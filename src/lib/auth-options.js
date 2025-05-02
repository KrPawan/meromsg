import CredentialsProvider from "next-auth/providers/credentials";
import { OAuthUserRepository, OrgRepository, UserRepository, UserRoleRepository } from "../../server/repository";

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
                if (!oAuthUser) throw new Error('Invalid user');
                if (oAuthUser.hashedPassword != credentials.password) throw new Error("Incorrect username or password");

                let user = null;
                let userRole = null;
                let org = null;
                if (oAuthUser.userId) {
                    const userRoleRepository = new UserRoleRepository();
                    userRole = await userRoleRepository.getUserRoleMappingAsync(oAuthUser.userId);
                    const userRepository = new UserRepository();
                    user = await userRepository.getUserAsync(oAuthUser.userId);
                    const orgRepository = new OrgRepository();
                    org = await orgRepository.getOrgAsync(oAuthUser.tenantId);
                }

                return {
                    id: oAuthUser.userId,
                    name: user.firstName + ' ' + user.lastName,
                    email: oAuthUser.email,
                    phone: oAuthUser.phoneNumber,
                    tenantId: oAuthUser.tenantId,
                    orgId: org.id,
                    orgFullName: org.fullName,
                    orgShortName: org.shortName,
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
                session.user.orgId = token.orgId;
                session.user.orgFullName = token.orgFullName;
                session.user.orgShortName = token.orgShortName;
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
                token.orgId = user.orgId;
                token.orgFullName = user.orgFullName;
                token.orgShortName = user.orgShortName;
            }

            return token
        }
    },
    secret: process.env.NEXTAUTH_SECRET,
}