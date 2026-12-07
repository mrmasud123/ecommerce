import { Controller, Get } from "@nestjs/common";

@Controller('test')
export class TestController{
    @Get('hello')
    sayhello(){
        return 'Hello World from sayhello() in TestController';
    }
}