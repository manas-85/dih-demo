// import { useContext } from 'react';
//
// import type { AuthContextType as JwtAuthContextType } from 'src/providers/auth/jwt';
// import { AuthContext } from 'src/providers/auth/jwt';
//
// type AuthContextType = JwtAuthContextType;
//
// export const useAuth = <T = AuthContextType>() => useContext(AuthContext) as T;
import { useContext } from 'react';

import type { AuthContextType as JwtAuthContextType } from 'src/providers/auth/jwt';
import { AuthContext } from 'src/providers/auth/jwt';

type AuthContextType = JwtAuthContextType;

export const useAuth = <T = AuthContextType>() => useContext(AuthContext) as T;
