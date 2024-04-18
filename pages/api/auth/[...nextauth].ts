import NextAuth, { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { MongoDBAdapter } from '@next-auth/mongodb-adapter';
import clientPromise from 'lib/mongodb';

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      profile(profile) {
        return {
          id: profile?.sub,
          name: profile?.given_name || profile?.login,
          username: profile?.name,
          email: profile?.email,
          image: profile?.picture,
          verified: true
        };
      }
    })
  ],
  callbacks: {
    async session({ session, user }) {
      // Send properties to the client, like an access_token from a provider.
      session.user?.name === user.name;
      return { ...session, user: { ...session?.user, id: user?.id } };
    }
  }
};

export default NextAuth(authOptions);
