import { CanActivate, ExecutionContext } from '../../../types';

export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.request;
    const authHeader = request.headers['authorization'];
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return true;
    }
    
    return false;
  }
}

