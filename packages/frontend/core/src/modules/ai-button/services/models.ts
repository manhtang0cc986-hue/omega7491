import { getCopilotRouteOptionsQuery } from '@affine/graphql';
import { signal } from '@preact/signals-core';
import { Service } from '@toeverything/infra';

import type { GraphQLService, SubscriptionService } from '../../cloud';
import type { GlobalStateService } from '../../storage';
import {
  type AIModelRouteSelection,
  resolveAIModelRouteSelection,
} from './byok-route-target';

const ROUTE_TARGET_KEY = 'AIManagedRouteTarget';

export interface AIModel {
  id: string;
  name: string;
  category: string;
  version: string;
  available: boolean;
}

function splitDisplayName(displayName: string) {
  const separator = displayName.includes(' · ') ? ' · ' : ' ';
  const separatorIndex = displayName.indexOf(separator);
  if (separatorIndex <= 0) {
    return { category: displayName, version: '' };
  }
  return {
    category: displayName.slice(0, separatorIndex),
    version: displayName.slice(separatorIndex + separator.length),
  };
}

export class AIModelService extends Service {
  readonly modelId = signal<string | undefined>(undefined);
  readonly models = signal<AIModel[]>([]);

  private workspaceId: string | undefined;
  private routeId: string | undefined;
  private requestId = 0;

  constructor(
    private readonly globalStateService: GlobalStateService,
    private readonly gqlService: GraphQLService,
    subscriptionService: SubscriptionService
  ) {
    super();
    const subscription = subscriptionService.subscription.ai$.subscribe(() => {
      if (this.workspaceId && this.routeId) {
        this.load(this.workspaceId, this.routeId).catch(console.error);
      }
    });
    this.disposables.push(() => subscription.unsubscribe());
  }

  setScope(workspaceId: string, routeId: string) {
    if (workspaceId === this.workspaceId && routeId === this.routeId) return;
    this.workspaceId = workspaceId;
    this.routeId = routeId;
    this.models.value = [];
    this.modelId.value = undefined;
    this.load(workspaceId, routeId).catch(console.error);
  }

  resetModel() {
    this.setModel(undefined);
  }

  setModel(modelId: string | undefined) {
    if (!this.workspaceId || !this.routeId) return;
    if (
      modelId &&
      !this.models.value.find(model => model.id === modelId)?.available
    ) {
      return;
    }
    this.modelId.value = modelId;
    this.globalStateService.globalState.set(
      this.storageKey(this.workspaceId, this.routeId),
      modelId
    );
  }

  getRouteSelection(): AIModelRouteSelection {
    return resolveAIModelRouteSelection(this.modelId.value);
  }

  private async load(workspaceId: string, routeId: string) {
    const requestId = ++this.requestId;
    const result = await this.gqlService.gql({
      query: getCopilotRouteOptionsQuery,
      variables: { workspaceId, promptName: routeId },
    });
    if (requestId !== this.requestId) return;
    const options = result.currentUser?.copilot?.routeOptions;
    if (!options) {
      this.models.value = [];
      this.modelId.value = undefined;
      return;
    }
    this.models.value = options.choices.map(choice => {
      const { category, version } = splitDisplayName(choice.displayName);
      return {
        id: choice.id,
        name: choice.displayName,
        category,
        version,
        available: choice.available,
      };
    });
    const selected = this.globalStateService.globalState.get<string>(
      this.storageKey(workspaceId, routeId)
    );
    const selectedAvailable = this.models.value.some(
      model => model.id === selected && model.available
    );
    this.modelId.value = selectedAvailable
      ? selected
      : (options.defaultTargetId ?? undefined);
    if (selected && !selectedAvailable) {
      this.globalStateService.globalState.set(
        this.storageKey(workspaceId, routeId),
        undefined
      );
    }
  }

  private storageKey(workspaceId: string, routeId: string) {
    return `${ROUTE_TARGET_KEY}:${workspaceId}:${routeId}`;
  }
}
