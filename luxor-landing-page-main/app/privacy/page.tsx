import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center space-x-2">
                        <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center border-2 border-accent/30">
                            <Image src="/images/lxr-logo.png" alt="Luxor Logo" width={24} height={24} className="w-6 h-6" />
                        </div>
                        <span className="text-xl font-bold text-foreground">LXR Network</span>
                    </Link>
                    <div className="flex items-center space-x-4">
                        <Link href="/datenschutz" className="text-muted-foreground hover:text-accent transition-colors">
                            Deutsch
                        </Link>
                        <Button asChild variant="outline">
                            <Link href="/">Back to Home</Link>
                        </Button>
                    </div>
                </div>
            </nav>

            <div className="pt-24 pb-16 px-4">
                <div className="container mx-auto max-w-4xl">
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
                        <p className="text-muted-foreground">Last updated: January 2025</p>
                    </div>

                    <div className="space-y-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>1. Data Protection at a Glance</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">General Information</h4>
                                    <p className="text-muted-foreground">
                                        The following notes provide a simple overview of what happens to your personal data when you visit
                                        this website. Personal data means all data that can be used to personally identify you. Detailed
                                        information on data protection can be found in the privacy policy set out below.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Data Collection on this Website</h4>
                                    <div className="space-y-2 text-muted-foreground">
                                        <p>
                                            <strong>Who is responsible for data collection on this website?</strong>
                                            <br />
                                            Data processing on this website is carried out by the website operator. The operator's contact
                                            details can be found under the section "Notice on the Responsible Entity" in this privacy policy.
                                        </p>

                                        <p>
                                            <strong>How do we collect your data?</strong>
                                            <br />
                                            Some data is collected when you provide it to us (e.g. by entering data into a contact form).
                                            Other data is collected automatically or after your consent when you visit the website, primarily
                                            technical data (e.g. browser, operating system, time of page view).
                                        </p>

                                        <p>
                                            <strong>What do we use your data for?</strong>
                                            <br />
                                            Part of the data is collected to ensure the error-free provision of the website. Other data may be
                                            used to analyze user behavior. If contracts can be concluded or initiated via the website,
                                            transmitted data is also processed for contract offers, orders, or other business requests.
                                        </p>

                                        <p>
                                            <strong>What rights do you have regarding your data?</strong>
                                            <br />
                                            You have the right to obtain, free of charge, information about the origin, recipient, and purpose
                                            of your stored personal data at any time. You also have the right to request the correction or
                                            deletion of this data, to revoke your consent, to request restriction of processing, and to lodge
                                            a complaint with the competent supervisory authority.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Analytics Tools and Tools from Third Parties</h4>
                                    <p className="text-muted-foreground">
                                        When visiting this website, your browsing behavior may be statistically evaluated, mainly using
                                        analysis programs.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>2. Hosting</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-muted-foreground">This website is hosted externally:</p>

                                <div>
                                    <h4 className="font-semibold mb-2">Hosting Provider</h4>
                                    <div className="text-muted-foreground">
                                        <p>
                                            Vercel Inc.
                                            <br />
                                            440 N Barranca Avenue #4133
                                            <br />
                                            Covina, CA 91723
                                            <br />
                                            United States
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Legal Basis</h4>
                                    <p className="text-muted-foreground">
                                        Hosting is carried out on the basis of Art. 6 (1) lit. b GDPR (performance of a contract) and Art. 6
                                        (1) lit. f GDPR (secure and efficient provision of the website). If consent is requested, processing
                                        is based on Art. 6 (1) lit. a GDPR in conjunction with § 25 (1) TDDDG.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Data Processing Agreement</h4>
                                    <p className="text-muted-foreground">
                                        A Data Processing Agreement (DPA) has been concluded with Vercel in accordance with GDPR.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>3. General Information and Mandatory Disclosures</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Data Protection</h4>
                                    <p className="text-muted-foreground">
                                        We take the protection of your personal data very seriously and handle it confidentially and in
                                        accordance with statutory data protection regulations.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Notice on the Responsible Entity</h4>
                                    <div className="text-muted-foreground">
                                        <p>The party responsible for data processing on this website is:</p>
                                        <p className="mt-2">
                                            Dominik Ulbricht
                                            <br />
                                            Am Schanzenbach 55
                                            <br />
                                            04746 Hartha OT Gersdorf
                                            <br />
                                            Tel: +49 162 4399616
                                            <br />
                                            E-Mail: ulbrichtdominik565@gmail.com
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Storage Duration</h4>
                                    <p className="text-muted-foreground">
                                        Data will be deleted as soon as the purpose no longer applies, unless statutory retention
                                        obligations exist.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Legal Bases for Processing</h4>
                                    <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                                        <li>Art. 6 (1) lit. a GDPR: Consent</li>
                                        <li>Art. 6 (1) lit. b GDPR: Contract performance</li>
                                        <li>Art. 6 (1) lit. c GDPR: Legal obligation</li>
                                        <li>Art. 6 (1) lit. f GDPR: Legitimate interest</li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Your Rights</h4>
                                    <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                                        <li>Revocation of consent</li>
                                        <li>Right to object to processing under Art. 6 (1) lit. e/f GDPR</li>
                                        <li>Right to lodge a complaint with a supervisory authority</li>
                                        <li>Right to data portability</li>
                                        <li>Right of access, rectification, erasure, and restriction of processing</li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">SSL/TLS Encryption</h4>
                                    <p className="text-muted-foreground">
                                        For security reasons and to protect the transmission of confidential content, this site uses SSL/TLS
                                        encryption.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>4. Data Collection on this Website</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Server Log Files</h4>
                                    <p className="text-muted-foreground">
                                        The provider of the website automatically collects and stores information in server log files that
                                        your browser automatically transmits: browser type, version, operating system, referrer URL,
                                        hostname, time of request, IP address.
                                        <br />
                                        Legal basis: Art. 6 (1) lit. f GDPR.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Requests by E-Mail, Telephone or Fax</h4>
                                    <p className="text-muted-foreground">
                                        Data from inquiries will be stored and processed for the purpose of handling your request (Art. 6
                                        (1) lit. b GDPR, or legitimate interest Art. 6 (1) lit. f GDPR).
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>5. Social Media & Giveaways</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-muted-foreground">
                                    We maintain social media profiles, particularly on X (Twitter) and Telegram, in order to communicate
                                    with our community and carry out campaigns such as giveaways.
                                </p>

                                <div>
                                    <h4 className="font-semibold mb-2">Data Processing in the Context of Social Media Profiles</h4>
                                    <p className="text-muted-foreground">
                                        When you interact with our profiles (e.g. comments, direct messages, likes), the respective platform
                                        operators process technical data (e.g. IP address, device information) and your publicly visible
                                        profile information. These platforms act as their own controllers; please refer to their privacy
                                        policies.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Giveaways / Campaigns (Cryptocurrencies)</h4>
                                    <div className="text-muted-foreground space-y-2">
                                        <p>
                                            When participating in giveaways we organize, we collect and process the following personal data,
                                            as far as necessary:
                                        </p>
                                        <ul className="list-disc pl-6">
                                            <li>Wallet address (e.g. Solana address)</li>
                                            <li>Public social media username (X handle / Telegram name)</li>
                                        </ul>
                                        <p>
                                            We do not request postal addresses, real names, or sensitive data. The wallet address is used
                                            solely for prize distribution. The social media username serves to identify the participant.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Legal Basis</h4>
                                    <p className="text-muted-foreground">
                                        Processing is carried out to implement and complete the giveaway (Art. 6 (1) lit. b GDPR). In some
                                        cases, processing may also be based on consent (Art. 6 (1) lit. a GDPR).
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Storage Duration</h4>
                                    <p className="text-muted-foreground">
                                        Data collected exclusively for giveaways will be deleted after completion and possible review
                                        periods, at the latest three months after payout, unless statutory retention obligations exist.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Note on Wallet Addresses</h4>
                                    <p className="text-muted-foreground">
                                        Wallet addresses are technically pseudonymous data. Nevertheless, we treat them as personal data and
                                        process them in compliance with GDPR.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>6. Blockchain Interactions (Swap & Rewards)</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-muted-foreground">
                                    Our website provides the possibility to exchange the cryptocurrency Solana (SOL) for our token Luxor
                                    (LXR) via a Web3 connection. The following processing activities occur:
                                </p>

                                <div>
                                    <h4 className="font-semibold mb-2">Processing Activities</h4>
                                    <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                                        <li>
                                            To use the function, you must connect your wallet address with our website and/or the underlying
                                            smart contract.
                                        </li>
                                        <li>
                                            During a swap, the Solana (SOL) you provide is transferred into the smart contract and the
                                            acquired LXR tokens are credited directly to your wallet.
                                        </li>
                                        <li>
                                            Transaction data (e.g. wallet address, token amount, time) is permanently and publicly stored on
                                            the blockchain.
                                        </li>
                                        <li>
                                            From the operations managed by the smart contract, rewards in LXR may be generated, which you can
                                            claim by reconnecting your wallet.
                                        </li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Legal Basis</h4>
                                    <p className="text-muted-foreground">
                                        Processing of your wallet address and transaction data is necessary to perform the requested swap
                                        and reward process (Art. 6 (1) lit. b GDPR).
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Special Features of Blockchain Transactions</h4>
                                    <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                                        <li>Wallet addresses are considered pseudonymous personal data.</li>
                                        <li>
                                            All transactions are public and permanently visible on the blockchain; deletion is technically
                                            impossible.
                                        </li>
                                        <li>
                                            We do not store wallet addresses permanently in our systems, but only process them as far as
                                            technically required for the use of the smart contract.
                                        </li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Recipients & Disclosure</h4>
                                    <p className="text-muted-foreground">
                                        Your transaction data is processed exclusively within the Solana network and the decentralized
                                        exchange Raydium. No disclosure to third parties outside the blockchain takes place.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Risks</h4>
                                    <p className="text-muted-foreground">
                                        Dealing with cryptocurrencies and smart contracts involves risks (e.g. price fluctuations, technical
                                        errors, wallet security risks). Users bear full responsibility for the secure handling of their
                                        wallets and private keys.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}
