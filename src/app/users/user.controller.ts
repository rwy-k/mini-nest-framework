import { Injectable } from '../../common/decorators';
import { Controller, Get, Post, Put, Delete } from '../../common/http.decorators';
import { Param, Query, Body } from '../../common/params.decorators';
import { UsePipe } from '../../common/pipes.decorators';
import { UseGuard } from '../../common/guards.decorators';
import { UseInterceptor } from '../../common/interceptors.decorators';
import { UseFilter } from '../../common/filters.decorators';
import { ZodValidationPipe } from '../../pipes/ZodValidationPipe';
import { NotFoundError } from '../../common/errors';

import { UserService } from './user.service';
import { ParseIntPipe } from './pipes/parse-int.pipe';
import { AuthGuard } from './guards/auth.guard';
import { LoggingInterceptor, TransformInterceptor } from './interceptors/logging.interceptor';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { CreateUserSchema, UpdateUserSchema, CreateUserDto, UpdateUserDto } from './dto/create-user.dto';

@Controller('users')
@UseInterceptor(new LoggingInterceptor())  
@UseFilter(new HttpExceptionFilter())
@Injectable()
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get('search')
  search(@Query('name') name: string) {
    const users = this.userService.findAll();
    if (name) {
      return users.filter(u => u.name.toLowerCase().includes(name.toLowerCase()));
    }
    return users;
  }

  @Get(':id')
  findOne(@Param('id', new ParseIntPipe()) id: number) {
    const user = this.userService.findOne(id);
    if (!user) {
      throw new NotFoundError(`User with id ${id} not found`);
    }
    return user;
  }

  @Post()
  @UseGuard(new AuthGuard())
  @UsePipe(new ZodValidationPipe(CreateUserSchema))
  create(@Body() body: CreateUserDto) {
    return this.userService.create(body);
  }

  @Put(':id')
  @UseGuard(new AuthGuard())
  @UseInterceptor(new TransformInterceptor())
  update(
    @Param('id', new ParseIntPipe()) id: number,
    @Body() @UsePipe(new ZodValidationPipe(UpdateUserSchema)) body: UpdateUserDto
  ) {
    const user = this.userService.update(id, body);
    if (!user) {
      throw new NotFoundError(`User with id ${id} not found`);
    }
    return user;
  }

  @Delete(':id')
  @UseGuard(new AuthGuard())
  delete(@Param('id', new ParseIntPipe()) id: number) {
    const deleted = this.userService.delete(id);
    if (!deleted) {
      throw new NotFoundError(`User with id ${id} not found`);
    }
    return { message: `User ${id} deleted successfully` };
  }
}

