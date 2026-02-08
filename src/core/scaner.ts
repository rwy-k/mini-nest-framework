import { ModuleOptions } from '../common/module.decorator';
import { MODULE_METADATA } from '../constants';
import { Container, Provider } from './container';

export class ModuleScanner {
  public controllers = new Set<any>();
  public providers: (Provider | any)[] = [];

  scan(rootModule: any) {
    const metadata: ModuleOptions = Reflect.getMetadata(MODULE_METADATA, rootModule);
    
    if (!metadata) return;

    if (metadata.imports) {
      metadata.imports.forEach(innerModule => this.scan(innerModule));
    }

    if (metadata.providers) {
      metadata.providers.forEach(p => this.providers.push(p));
    }

    if (metadata.controllers) {
      metadata.controllers.forEach(c => this.controllers.add(c));
    }
  }

  registerProviders(container: Container): void {
    this.providers.forEach(provider => {
      container.register(provider);
    });
  }
}
