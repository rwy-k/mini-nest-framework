import * as fs from 'fs';
import * as path from 'path';
import { CONFIG_TOKEN, MODULE_METADATA } from '../constants';
import { ConfigModuleOptions } from '../types';

let configInstance: Record<string, any> | null = null;

export class ConfigModule {
  static forRoot(options: ConfigModuleOptions = {}): any {
    const { envFilePath = '.env', schema } = options;

    const config = this.loadEnv(envFilePath);

    if (schema) {
      const result = schema.safeParse(config);
      if (!result.success) {
        throw new Error(`Config validation failed: ${JSON.stringify(result.error.issues)}`);
      }
      configInstance = result.data as Record<string, any>;
    } else {
      configInstance = config;
    }

    class ConfigModuleClass {}

    Reflect.defineMetadata(MODULE_METADATA, {
      providers: [
        {
          provide: CONFIG_TOKEN,
          useValue: configInstance,
        },
      ],
      exports: [CONFIG_TOKEN],
    }, ConfigModuleClass);

    return ConfigModuleClass;
  }

  private static loadEnv(envFilePath: string): Record<string, string> {
    const config: Record<string, string> = {};

    try {
      const fullPath = path.resolve(process.cwd(), envFilePath);
      const content = fs.readFileSync(fullPath, 'utf-8');

      content.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const [key, ...valueParts] = trimmed.split('=');
          if (key) {
            let value = valueParts.join('=');
            if ((value.startsWith('"') && value.endsWith('"')) || 
                (value.startsWith("'") && value.endsWith("'"))) {
              value = value.slice(1, -1);
            }
            config[key.trim()] = value;
          }
        }
      });
    } catch (err) {
      console.warn(`Warning: Could not load ${envFilePath}`);
    }

    return { ...process.env, ...config } as Record<string, string>;
  }

  static getConfig(): Record<string, any> {
    if (!configInstance) {
      throw new Error('ConfigModule not initialized. Call ConfigModule.forRoot() first.');
    }
    return configInstance;
  }
}

export function getConfig<T = any>(key?: string): T {
  const config = ConfigModule.getConfig();
  if (key) {
    return config[key];
  }
  return config as T;
}

