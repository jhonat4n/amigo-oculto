import { env } from "./env";
import { DEFAULT_REGISTRATION_DEADLINE } from "./event-config";

export function registrationDeadline() { return env.REGISTRATION_DEADLINE ?? DEFAULT_REGISTRATION_DEADLINE; }
