import CredentialsProvider from "next-auth/providers/credentials";
import { OAuthUserRepository, UserRepository, UserRoleRepository } from "../../server/repository";

export const authOptions = {
    // Configure one or more authentication providers`
    providers: [
        CredentialsProvider({
            // The name to display on the sign in form (e.g. 'Sign in with...')
            id: "credentials",
            name: "Credentials",
            type: "credentials",
            // The credentials is used to generate a suitable form on the sign in page.
            // You can specify whatever fields you are expecting to be submitted.
            // e.g. domain, username, password, 2FA token, etc.
            // You can pass any HTML attribute to the <input> tag through the object.
            credentials: {
                username: { label: "Username", type: "text", placeholder: "jsmith" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials, req) {
                // You need to provide your own logic here that takes the credentials
                // submitted and returns either a object representing a user or value
                // that is false/null if the credentials are invalid.
                // e.g. return { id: 1, name: 'J Smith', email: 'jsmith@example.com' }
                // You can also use the `req` object to obtain additional parameters
                // (i.e., the request IP address)
                const oAuthUserRepository = new OAuthUserRepository();
                const oAuthUser = await oAuthUserRepository.getOAuthUserByEmailAsync(credentials.email);
                if (!oAuthUser || oAuthUser.length != 1) throw new Error('Invalid user');
                if (oAuthUser[0].hashedPassword != credentials.password) throw new Error("Incorrect username or password");

                let user = null;
                let userRole = null;
                if (oAuthUser[0].userId) {
                    const userRoleRepository = new UserRoleRepository();
                    userRole = await userRoleRepository.getUserRoleMappingAsync(oAuthUser[0].userId);
                    const userRepository = new UserRepository();
                    user = await userRepository.getUserAsync(oAuthUser[0].userId);
                }

                return {
                    id: oAuthUser[0].userId,
                    name: user.firstName + ' ' + user.lastName,
                    email: oAuthUser[0].email,
                    phone: oAuthUser[0].phoneNumber,
                    tenantId: oAuthUser[0].tenantId,
                    permissions: userRole?.permissions ? JSON.parse(userRole?.permissions) : []
                };
            }
        })
    ],
    session: {
        strategy: 'jwt',
        maxAge: 60 * 60
    },
    jwt: {
        maxAge: 60 * 60
    },
    pages: {
        signIn: '/sign-in',
    },
    callbacks: {
        async signIn({ user, account, profile, email, credentials }) {
            return true
        },
        async redirect({ url, baseUrl }) {
            return baseUrl
        },
        async session({ session, user, token }) {
            if (token) {
                // These data will be sent to client
                session.user.name = token.name;
                session.user.email = token.email;
                session.user.phone = token.phone;
                session.user.permissions = token.permissions;
            }

            return session
        },
        async jwt({ token, user, account, profile, isNewUser }) {
            if (user) {
                // These data will be stored only for server
                token.id = user.id;
                token.name = user.name;
                token.email = user.email;
                token.phone = user.phone;
                token.tenantId = user.tenantId;
                token.permissions = user.permissions;
            }

            return token
        }
    },
    secret: process.env.NEXTAUTH_SECRET,
}