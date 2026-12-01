"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedAdmin = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const mongoose_1 = __importDefault(require("mongoose"));
const User_1 = __importDefault(require("../models/User"));
const prisma_1 = __importDefault(require("../config/prisma"));
const seedAdmin = () => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const email = (_a = process.env.ADMIN_SEED_EMAIL) === null || _a === void 0 ? void 0 : _a.trim().toLowerCase();
    const password = process.env.ADMIN_SEED_PASSWORD;
    if (!email || !password)
        return;
    const profile = { firstName: 'System', lastName: 'Admin', email, role: 'admin', profileCompleted: true };
    try {
        if (prisma_1.default) {
            const existing = yield prisma_1.default.user.findUnique({ where: { email } });
            if (!existing) {
                yield prisma_1.default.user.create({ data: Object.assign(Object.assign({}, profile), { password: yield bcrypt_1.default.hash(password, 10) }) });
            }
        }
        else if (mongoose_1.default.connection.readyState === 1 && !(yield User_1.default.exists({ email }))) {
            yield User_1.default.create(Object.assign(Object.assign({}, profile), { password }));
        }
    }
    catch (error) {
        console.error('Unable to provision the configured administrator:', error);
    }
});
exports.seedAdmin = seedAdmin;
