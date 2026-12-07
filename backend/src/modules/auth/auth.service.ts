import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { HttpError } from '../../errors/http-error';
import type { UserRole } from '../../types/express';
import type { LoginInput, RegisterInput } from './auth.schemas';
import type { UserRecord, UserStore } from './user.store';

export interface JwtConfig {
  secret: string;
  expiresIn: string;
}

export interface PublicUser {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

const BCRYPT_ROUNDS = 10;

// Compared against when the email is unknown, so that login takes about the same
// time whether or not the account exists (limits account enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

export function toPublicUser(user: UserRecord): PublicUser {
  return { id: user.id, email: user.email, fullName: user.fullName, role: user.role };
}

export class AuthService {
  constructor(
    private readonly users: UserStore,
    private readonly jwtConfig: JwtConfig,
  ) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await this.users.findByEmail(input.email);
    if (existing) {
      throw HttpError.conflict('An account with this email already exists');
    }
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const user = await this.users.create({
      email: input.email,
      passwordHash,
      fullName: input.fullName,
    });
    return { token: this.signToken(user), user: toPublicUser(user) };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.users.findByEmail(input.email);
    const passwordOk = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !passwordOk) {
      // Same message for unknown email and wrong password.
      throw HttpError.unauthorized('Invalid email or password');
    }
    return { token: this.signToken(user), user: toPublicUser(user) };
  }

  async getProfile(userId: number): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw HttpError.unauthorized('Account no longer exists');
    }
    return toPublicUser(user);
  }

  private signToken(user: UserRecord): string {
    const options: SignOptions = { expiresIn: this.jwtConfig.expiresIn as SignOptions['expiresIn'] };
    return jwt.sign({ role: user.role }, this.jwtConfig.secret, { ...options, subject: String(user.id) });
  }
}
