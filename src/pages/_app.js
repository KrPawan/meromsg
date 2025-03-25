import "@/styles/globals.css";
import { LayoutComponent } from "../components/layouts";
import { useEffect, useState } from "react";
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

import FlowbiteScript from "@/components/scripts/flowbite.script";

export default function App({ Component, pageProps }) {

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <>
      <FlowbiteScript />
      <SessionProvider>
        <Auth setIsLoggedIn={setIsLoggedIn}>
          {isLoggedIn ? (
            <LayoutComponent>
              <Component {...pageProps} />
            </LayoutComponent>
          ) : (
            <Component {...pageProps} />
          )}
        </Auth>
      </SessionProvider>
    </>
  );
}


function Auth({ children, setIsLoggedIn }) {
  // if `{ required: true }` is supplied, `status` can only be "loading" or "authenticated"
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      setIsLoggedIn(false);
      router.push("/sign-in");
    } else if (status === "authenticated") {
      setIsLoggedIn(true);
      if (router.pathname == "/sign-in") {
        router.push("/dashboard");
      }
    }
  }, [status, setIsLoggedIn]);

  if (status === "loading") {
    return <div>Loading...</div>;
  }

  return children;
}