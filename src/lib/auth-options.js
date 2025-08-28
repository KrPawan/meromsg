import CredentialsProvider from "next-auth/providers/credentials";
import { sequelize } from "../../server/db-config/database.js";
import { DataTypes } from "sequelize";

// Define User model for authentication
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  firstName: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  lastName: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  phoneNumber: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'users',
  timestamps: true
});

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      type: "credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "user@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        try {
          // Test database connection
          await sequelize.authenticate();
          
          // Find user by email
          const user = await User.findOne({
            where: {
              email: credentials.email,
              isActive: true
            }
          });

          if (user && user.password === credentials.password) {
            return {
              id: user.id,
              name: `${user.firstName} ${user.lastName}`,
              email: user.email,
              image: null
            };
          }
          
          return null;
        } catch (error) {
          console.error('Authentication error:', error);
          // Fallback to hardcoded credentials if database fails
          if (credentials.email === "admin@nidhimsg.com" && credentials.password === "admin123") {
            return {
              id: 1,
              name: "Admin User",
              email: credentials.email,
              image: null
            };
          }
          return null;
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60 // 24 hours
  },
  pages: {
    signIn: '/sign-in',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    }
  },
  events: {
    async signOut({ token, session }) {
      // Clear any stored data or perform cleanup
      console.log('User signed out successfully');
    },
    async signIn({ user, account, profile, isNewUser }) {
      console.log('User signed in successfully:', user.email);
    }
  }
};