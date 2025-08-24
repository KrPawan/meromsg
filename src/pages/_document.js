import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
    return (
        <Html lang="en">
            <Head>
                <title>NidhiMsg - Professional WhatsApp Bulk Messaging Platform</title>
                <meta name="description" content="NidhiMsg - Professional WhatsApp bulk messaging platform " />
                <meta name="keywords" content="WhatsApp, bulk messaging, campaign management, contact management, NidhiMsg" />
                <meta name="author" content="NidhiMsg" />
                <meta property="og:title" content="NidhiMsg - Professional WhatsApp Bulk Messaging Platform" />
                <meta property="og:description" content="Professional WhatsApp bulk messaging platform for businesses and organizations" />
                <meta property="og:type" content="website" />
                <link rel="icon" href="/images/nidhimsg-logo.png" />
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    );
}
