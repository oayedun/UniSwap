import type {
  VisualSearchProvider,
  VisualSearchRequest,
  VisualSearchResult,
} from '../../../types/visual-search';

export class TfliteVisualSearchProvider implements VisualSearchProvider {
  id = 'tflite' as const;

  isConfigured() {
    return false;
  }

  async classifyImage(_request: VisualSearchRequest): Promise<VisualSearchResult> {
    throw new Error('On-device visual search requires an iOS or Android native build.');
  }
}
