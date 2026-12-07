import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';


@Controller('users')
export class UsersController {


    // GET /api/users
    @UseGuards(AuthGuard)
    @Get()
    findAll() {
        return [
            {
                id: 1,
                name: "Masud",
                age: 26
            },
            {
                id: 2,
                name: "Rana",
                age: 27
            },
            {
                id: 3,
                name: "Rafi",
                age: 28
            }
        ];
    }
}
