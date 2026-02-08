import express from 'express';
import { RouterExplorer } from './router-explorer';
import { Container } from './container';
import { ModuleScanner } from './scaner';
import { NestApplication } from '../types';

export class NestFactory {
  static async create(rootModule: any): Promise<NestApplication> {
    const app = express();
    app.use(express.json());

    const container = new Container();
    const scanner = new ModuleScanner();
    scanner.scan(rootModule);

    scanner.registerProviders(container);

    const explorer = new RouterExplorer(container);

    scanner.controllers.forEach(controller => {
      explorer.explore(controller, app);
    });

    app.use((err: any, req: express.Request, res: express.Response) => {
      console.error('Unhandled error:', err);
      res.status(500).json({
        statusCode: 500,
        message: 'Internal Server Error'
      });
    });

    const nestApp: NestApplication = {
      useGlobalPipes(...pipes: any[]) {
        explorer.setGlobalPipes(pipes);
        return nestApp;
      },
      useGlobalGuards(...guards: any[]) {
        explorer.setGlobalGuards(guards);
        return nestApp;
      },
      useGlobalInterceptors(...interceptors: any[]) {
        explorer.setGlobalInterceptors(interceptors);
        return nestApp;
      },
      useGlobalFilters(...filters: any[]) {
        explorer.setGlobalFilters(filters);
        return nestApp;
      },
      listen: (port: number) => {
        app.listen(port, () => {
          console.log(`Server running on port ${port}`);
        });
      }
    };

    return nestApp;
  }
}
