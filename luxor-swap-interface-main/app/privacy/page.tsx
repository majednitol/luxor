import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <Link href="/">
                        <Button variant="outline" className="mb-4 bg-transparent">
                            ← Back to LUXOR Swap
                        </Button>
                    </Link>
                    <div className="flex items-center space-x-4 mb-6">
                        <Image src="/icons/luxor-logo.png" alt="LUXOR" width={32} height={32} className="rounded-full" />
                        <h1 className="text-3xl font-bold text-primary">Privacy Policy</h1>
                    </div>
                    <div className="flex space-x-4 mb-6">
                        <Link href="/privacy">
                            <Button variant="default" size="sm">
                                English
                            </Button>
                        </Link>
                        <Link href="/privacy/de">
                            <Button variant="outline" size="sm">
                                Deutsch
                            </Button>
                        </Link>
                    </div>
                </div>

                <Card className="p-8 bg-card/90 border-border">
                    <div className="prose prose-invert max-w-none space-y-6">
                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">1. Data Protection at a Glance</h2>

                            <h3 className="text-xl font-medium mb-3">General Information</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                The following notes provide a simple overview of what happens to your personal data when you visit this
                                website. Personal data means all data that can be used to personally identify you. Detailed information
                                on data protection can be found in the privacy policy set out below.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Data Collection on this Website</h3>
                            <div className="space-y-3 text-muted-foreground">
                                <div>
                                    <strong className="text-foreground">Who is responsible for data collection on this website?</strong>
                                    <p>
                                        Data processing on this website is carried out by the website operator. The operator's contact
                                        details can be found under the section "Notice on the Responsible Entity" in this privacy policy.
                                    </p>
                                </div>
                                <div>
                                    <strong className="text-foreground">How do we collect your data?</strong>
                                    <p>
                                        Some data is collected when you provide it to us (e.g. by entering data into a contact form). Other
                                        data is collected automatically or after your consent when you visit the website, primarily
                                        technical data (e.g. browser, operating system, time of page view).
                                    </p>
                                </div>
                                <div>
                                    <strong className="text-foreground">What do we use your data for?</strong>
                                    <p>
                                        Part of the data is collected to ensure the error-free provision of the website. Other data may be
                                        used to analyze user behavior. If contracts can be concluded or initiated via the website,
                                        transmitted data is also processed for contract offers, orders, or other business requests.
                                    </p>
                                </div>
                                <div>
                                    <strong className="text-foreground">What rights do you have regarding your data?</strong>
                                    <p>
                                        You have the right to obtain, free of charge, information about the origin, recipient, and purpose
                                        of your stored personal data at any time. You also have the right to request the correction or
                                        deletion of this data, to revoke your consent, to request restriction of processing, and to lodge a
                                        complaint with the competent supervisory authority.
                                    </p>
                                </div>
                            </div>

                            <h3 className="text-xl font-medium mb-3">Analytics Tools and Tools from Third Parties</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                When visiting this website, your browsing behavior may be statistically evaluated, mainly using analysis
                                programs.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">2. Hosting</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">This website is hosted externally:</p>

                            <h3 className="text-xl font-medium mb-3">Hosting Provider</h3>
                            <div className="text-muted-foreground space-y-1">
                                <p>Vercel Inc.</p>
                                <p>440 N Barranca Avenue #4133</p>
                                <p>Covina, CA 91723</p>
                                <p>United States</p>
                            </div>

                            <h3 className="text-xl font-medium mb-3 mt-4">Legal Basis</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Hosting is carried out on the basis of Art. 6 (1) lit. b GDPR (performance of a contract) and Art. 6 (1)
                                lit. f GDPR (secure and efficient provision of the website). If consent is requested, processing is
                                based on Art. 6 (1) lit. a GDPR in conjunction with § 25 (1) TDDDG.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Data Processing Agreement</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                A Data Processing Agreement (DPA) has been concluded with Vercel in accordance with GDPR.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">
                                3. General Information and Mandatory Disclosures
                            </h2>

                            <h3 className="text-xl font-medium mb-3">Data Protection</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                We take the protection of your personal data very seriously and handle it confidentially and in
                                accordance with statutory data protection regulations.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Notice on the Responsible Entity</h3>
                            <div className="text-muted-foreground space-y-1 mb-4">
                                <p>The party responsible for data processing on this website is:</p>
                                <p className="mt-2">Dominik Ulbricht</p>
                                <p>Am Schanzenbach 55</p>
                                <p>04746 Hartha OT Gersdorf</p>
                                <p>Tel: +49 162 4399616</p>
                                <p>E-Mail: ulbrichtdominik565@gmail.com</p>
                            </div>

                            <h3 className="text-xl font-medium mb-3">Storage Duration</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Data will be deleted as soon as the purpose no longer applies, unless statutory retention obligations
                                exist.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Legal Bases for Processing</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                                <li>Art. 6 (1) lit. a GDPR: Consent</li>
                                <li>Art. 6 (1) lit. b GDPR: Contract performance</li>
                                <li>Art. 6 (1) lit. c GDPR: Legal obligation</li>
                                <li>Art. 6 (1) lit. f GDPR: Legitimate interest</li>
                            </ul>

                            <h3 className="text-xl font-medium mb-3">Your Rights</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                                <li>Revocation of consent</li>
                                <li>Right to object to processing under Art. 6 (1) lit. e/f GDPR</li>
                                <li>Right to lodge a complaint with a supervisory authority</li>
                                <li>Right to data portability</li>
                                <li>Right of access, rectification, erasure, and restriction of processing</li>
                            </ul>

                            <h3 className="text-xl font-medium mb-3">SSL/TLS Encryption</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                For security reasons and to protect the transmission of confidential content, this site uses SSL/TLS
                                encryption.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">4. Data Collection on this Website</h2>

                            <h3 className="text-xl font-medium mb-3">Server Log Files</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                The provider of the website automatically collects and stores information in server log files that your
                                browser automatically transmits: browser type, version, operating system, referrer URL, hostname, time
                                of request, IP address.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mb-4">Legal basis: Art. 6 (1) lit. f GDPR.</p>

                            <h3 className="text-xl font-medium mb-3">Requests by E-Mail, Telephone or Fax</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Data from inquiries will be stored and processed for the purpose of handling your request (Art. 6 (1)
                                lit. b GDPR, or legitimate interest Art. 6 (1) lit. f GDPR).
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">5. Social Media & Giveaways</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                We maintain social media profiles, particularly on X (Twitter) and Telegram, in order to communicate
                                with our community and carry out campaigns such as giveaways.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Data Processing in the Context of Social Media Profiles</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                When you interact with our profiles (e.g. comments, direct messages, likes), the respective platform
                                operators process technical data (e.g. IP address, device information) and your publicly visible profile
                                information. These platforms act as their own controllers; please refer to their privacy policies.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Giveaways / Campaigns (Cryptocurrencies)</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                When participating in giveaways we organize, we collect and process the following personal data, as far
                                as necessary:
                            </p>
                            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                                <li>Wallet address (e.g. Solana address)</li>
                                <li>Public social media username (X handle / Telegram name)</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                We do not request postal addresses, real names, or sensitive data. The wallet address is used solely for
                                prize distribution. The social media username serves to identify the participant.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Legal Basis</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Processing is carried out to implement and complete the giveaway (Art. 6 (1) lit. b GDPR). In some
                                cases, processing may also be based on consent (Art. 6 (1) lit. a GDPR).
                            </p>

                            <h3 className="text-xl font-medium mb-3">Storage Duration</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Data collected exclusively for giveaways will be deleted after completion and possible review periods,
                                at the latest three months after payout, unless statutory retention obligations exist.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Note on Wallet Addresses</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Wallet addresses are technically pseudonymous data. Nevertheless, we treat them as personal data and
                                process them in compliance with GDPR.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">6. Blockchain Interactions (Swap & Rewards)</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Our website provides the possibility to exchange the cryptocurrency Solana (SOL) for our token Luxor
                                (LXR) via a Web3 connection. The following processing activities occur:
                            </p>

                            <h3 className="text-xl font-medium mb-3">Processing Activities</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
                                <li>
                                    To use the function, you must connect your wallet address with our website and/or the underlying smart
                                    contract.
                                </li>
                                <li>
                                    During a swap, the Solana (SOL) you provide is transferred into the smart contract and the acquired
                                    LXR tokens are credited directly to your wallet.
                                </li>
                                <li>
                                    Transaction data (e.g. wallet address, token amount, time) is permanently and publicly stored on the
                                    blockchain.
                                </li>
                                <li>
                                    From the operations managed by the smart contract, rewards in LXR may be generated, which you can
                                    claim by reconnecting your wallet.
                                </li>
                            </ul>

                            <h3 className="text-xl font-medium mb-3">Legal Basis</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Processing of your wallet address and transaction data is necessary to perform the requested swap and
                                reward process (Art. 6 (1) lit. b GDPR).
                            </p>

                            <h3 className="text-xl font-medium mb-3">Special Features of Blockchain Transactions</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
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

                            <h3 className="text-xl font-medium mb-3">Recipients & Disclosure</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Your transaction data is processed exclusively within the Solana network and the decentralized exchange
                                Raydium. No disclosure to third parties outside the blockchain takes place.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Risks</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Dealing with cryptocurrencies and smart contracts involves risks (e.g. price fluctuations, technical
                                errors, wallet security risks). Users bear full responsibility for the secure handling of their wallets
                                and private keys.
                            </p>
                        </section>
                    </div>
                </Card>
            </div>
        </div>
    )
}
