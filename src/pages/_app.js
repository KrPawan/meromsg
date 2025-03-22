import "@/styles/globals.css";
import { LeftNavComponent, FooterComponent, TopNavComponent } from "../components";

export default function App({ Component, pageProps }) {

  return (
    <>
      <div><TopNavComponent />
        <div className="flex">
          <LeftNavComponent />
          <div>
            <Component {...pageProps} />
            <FooterComponent />
          </div>
        </div>
      </div>
    </>
  );
}
