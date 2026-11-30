import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * The documentation of the API, generated from the controllers and the classes of the answers:
 * the interface at /api/docs and the OpenAPI document at /api/docs-json.
 */
export function setupDocs(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('PulseBoard API')
    .setDescription('The sales of Harbor & Pine Supply. Money is in cents; days are days of Portland, Oregon.')
    .setVersion('1.0.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, { jsonDocumentUrl: 'api/docs-json' });
}
