import { Logger } from '@n8n/backend-common';
import { OnLifecycleEvent, type NodeExecuteAfterContext } from '@n8n/decorators';
import { Service } from '@n8n/di';

import { Push } from '@/push';

/**
 * Service that handles browser API calls triggered by workflow nodes.
 * When a node sets browserApi metadata, this service sends a push message
 * to connected browser sessions to invoke the appropriate browser API.
 *
 * Supported types:
 * - 'notification': Display a native browser notification
 *
 * Future types can include: 'playSound', 'textToSpeech', 'updateTitle', etc.
 */
@Service()
export class BrowserApiService {
	constructor(
		private readonly push: Push,
		private readonly logger: Logger,
	) {
		this.logger = this.logger.scoped('push');
	}

	@OnLifecycleEvent('nodeExecuteAfter')
	handleNodeExecuteAfter(ctx: NodeExecuteAfterContext) {
		const browserApi = ctx.taskData.metadata?.browserApi;

		if (!browserApi) {
			return;
		}

		this.logger.debug('Sending browser API message', {
			workflowId: ctx.workflow.id,
			nodeName: ctx.nodeName,
			type: browserApi.type,
		});

		// Forward to frontend - the handler will dispatch based on type
		this.push.broadcast({
			type: 'browserApi',
			data: {
				...browserApi,
				workflowId: ctx.workflow.id,
				workflowName: ctx.workflow.name,
			},
		});
	}
}
