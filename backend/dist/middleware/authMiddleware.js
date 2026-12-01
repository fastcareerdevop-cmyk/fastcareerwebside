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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.employerOrAdmin = exports.adminOrEmployee = exports.admin = exports.protect = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const mongoose_1 = __importDefault(require("mongoose"));
const prisma_1 = __importDefault(require("../config/prisma"));
const User_1 = __importDefault(require("../models/User"));
const sanitizeUser = (user) => {
    if (!user)
        return user;
    const { password: _password, passwordResetOtpHash: _otpHash, passwordResetTokenHash: _tokenHash } = user, safeUser = __rest(user, ["password", "passwordResetOtpHash", "passwordResetTokenHash"]);
    return safeUser;
};
const protect = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    let token;
    // 1. Extract token from header or query param
    if (req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')) {
        const parts = req.headers.authorization.split(' ');
        if (parts.length === 2 && parts[1] && parts[1] !== 'null' && parts[1] !== 'undefined') {
            token = parts[1];
        }
    }
    else if (req.query && req.query.token) {
        token = String(req.query.token);
    }
    const secret = process.env.JWT_SECRET;
    if (token && secret) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, secret, { algorithms: ['HS256'] });
            if (typeof decoded.id === 'string' && decoded.id) {
                if (prisma_1.default) {
                    const user = yield prisma_1.default.user.findUnique({ where: { id: decoded.id } });
                    if (user)
                        req.user = Object.assign(Object.assign({}, sanitizeUser(user)), { _id: user.id });
                }
                if (!req.user && mongoose_1.default.connection.readyState === 1 && mongoose_1.default.isValidObjectId(decoded.id)) {
                    const user = yield User_1.default.findById(decoded.id);
                    if (user)
                        req.user = sanitizeUser(user.toObject());
                }
            }
        }
        catch (_a) {
            return res.status(401).json({ message: 'Authentication required. Please log in.' });
        }
    }
    if (req.user)
        return next();
    // 4. If no valid user found
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
});
exports.protect = protect;
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        return next();
    }
    return res.status(403).json({ message: 'Not authorized as an admin' });
};
exports.admin = admin;
const adminOrEmployee = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'employee')) {
        return next();
    }
    return res.status(403).json({ message: 'Admin or Employee access required' });
};
exports.adminOrEmployee = adminOrEmployee;
const employerOrAdmin = (req, res, next) => {
    if (req.user && (req.user.role === 'employer' || req.user.role === 'admin' || req.user.role === 'employee')) {
        return next();
    }
    return res.status(403).json({ message: 'Employer, Admin or Employee access required' });
};
exports.employerOrAdmin = employerOrAdmin;
