import CredentialsProvider from "next-auth/providers/credentials";
import { GuardianRepository, OAuthUserRepository, UserRepository } from "../../server/repository";
import { UserType } from "../../server/models";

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
                if (oAuthUser.status != 1) throw new Error('Account has been suspended');

                let user = null;
                if (oAuthUser.userId) {
                    if (oAuthUser.userType == UserType.FACULTY) {
                        const userRepository = new UserRepository();
                        user = await userRepository.getUserBasicDetailsAsync(oAuthUser.userId);
                    }
                    else if (oAuthUser.userType == UserType.GUARDIAN) {
                        const guardianRepository = new GuardianRepository();
                        user = await guardianRepository.getGuardianBasicDetailsAsync(oAuthUser.userId);
                    }
                }

                let loggedInUser = {
                    id: oAuthUser.userId,
                    userId: user.userId,
                    name: user.firstName + ' ' + user.lastName,
                    email: oAuthUser.email,
                    phone: oAuthUser.phoneNumber,
                    imageUrl: user.imageUrl,
                    tenantId: oAuthUser.tenantId,
                    orgId: user.orgId,
                    orgFullName: user.orgFullName,
                    orgShortName: user.orgShortName,
                    orgFullAddress: user.orgFullAddress,
                    userType: oAuthUser.userType,
                    weekends: JSON.parse(user.weekends),
                    currency: user.currency,
                    calendarType: user.calendarType,
                };

                if (oAuthUser.userType == UserType.FACULTY)
                    return {
                        ...loggedInUser,
                        permissions: JSON.parse(user.permissions),
                        noOfPeriods: user.noOfPeriods,
                    };
                else
                    return loggedInUser;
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
                session.user.userType = token.userType;
                session.user.imageUrl = token.imageUrl;
                session.org = {
                    id: token.orgId,
                    fullName: token.orgFullName,
                    shortName: token.orgShortName,
                    fullAddress: token.orgFullAddress,
                    weekends: token.weekends,
                    currency: token.currency, 
                    calendarType: token.calendarType,
                }

                if (token.userType == UserType.FACULTY) {
                    session.user.permissions = token.permissions;
                    session.org = {
                        ...session.org,
                        noOfPeriods: token.noOfPeriods,
                    }
                }
            }

            return session
        },
        async jwt({ token, user, account, profile, isNewUser }) {
            if (user) {
                // These data will be stored only for server
                token.id = user.id;
                token.userId = user.userId;
                token.name = user.name;
                token.email = user.email;
                token.phone = user.phone;
                token.imageUrl = user.imageUrl;
                token.tenantId = user.tenantId;
                token.orgId = user.orgId;
                token.orgFullName = user.orgFullName;
                token.orgShortName = user.orgShortName;
                token.orgFullAddress = user.orgFullAddress;
                token.userType = user.userType;
                token.weekends = user.weekends;
                token.currency = user.currency;
                token.calendarType = user.calendarType;

                if (user.userType == UserType.FACULTY) {
                    token.permissions = user.permissions;
                    token.noOfPeriods = user.noOfPeriods;
                }
            }

            return token
        }
    },
    secret: process.env.NEXTAUTH_SECRET,
}