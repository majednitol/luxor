import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function PrivacyPolicyDE() {
    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <Link href="/">
                        <Button variant="outline" className="mb-4 bg-transparent">
                            ← Zurück zu LUXOR Swap
                        </Button>
                    </Link>
                    <div className="flex items-center space-x-4 mb-6">
                        <Image src="/icons/luxor-logo.png" alt="LUXOR" width={32} height={32} className="rounded-full" />
                        <h1 className="text-3xl font-bold text-primary">Datenschutzerklärung</h1>
                    </div>
                    <div className="flex space-x-4 mb-6">
                        <Link href="/privacy">
                            <Button variant="outline" size="sm">
                                English
                            </Button>
                        </Link>
                        <Link href="/privacy/de">
                            <Button variant="default" size="sm">
                                Deutsch
                            </Button>
                        </Link>
                    </div>
                </div>

                <Card className="p-8 bg-card/90 border-border">
                    <div className="prose prose-invert max-w-none space-y-6">
                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">1. Datenschutz auf einen Blick</h2>

                            <h3 className="text-xl font-medium mb-3">Allgemeine Hinweise</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten
                                passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie
                                persönlich identifiziert werden können. Ausführliche Informationen zum Thema Datenschutz entnehmen Sie
                                unserer unter diesem Text aufgeführten Datenschutzerklärung.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Datenerfassung auf dieser Website</h3>
                            <div className="space-y-3 text-muted-foreground">
                                <div>
                                    <strong className="text-foreground">
                                        Wer ist verantwortlich für die Datenerfassung auf dieser Website?
                                    </strong>
                                    <p>
                                        Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten
                                        können Sie dem Abschnitt „Hinweis zur Verantwortlichen Stelle" in dieser Datenschutzerklärung
                                        entnehmen.
                                    </p>
                                </div>
                                <div>
                                    <strong className="text-foreground">Wie erfassen wir Ihre Daten?</strong>
                                    <p>
                                        Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen (z. B. Eingaben im
                                        Kontaktformular). Andere Daten werden automatisch oder nach Ihrer Einwilligung beim Besuch der
                                        Website durch unsere IT-Systeme erfasst (z. B. Browser, Betriebssystem, Uhrzeit).
                                    </p>
                                </div>
                                <div>
                                    <strong className="text-foreground">Wofür nutzen wir Ihre Daten?</strong>
                                    <p>
                                        Ein Teil der Daten wird erhoben, um eine fehlerfreie Bereitstellung der Website zu gewährleisten.
                                        Andere Daten können zur Analyse des Nutzerverhaltens verwendet werden. Sofern über die Website
                                        Verträge geschlossen oder angebahnt werden können, werden die übermittelten Daten auch für
                                        Vertragsangebote, Bestellungen oder Auftragsanfragen verarbeitet.
                                    </p>
                                </div>
                                <div>
                                    <strong className="text-foreground">Welche Rechte haben Sie bezüglich Ihrer Daten?</strong>
                                    <p>
                                        Sie haben jederzeit das Recht, unentgeltlich Auskunft über Herkunft, Empfänger und Zweck Ihrer
                                        gespeicherten personenbezogenen Daten zu erhalten. Außerdem haben Sie das Recht, Berichtigung oder
                                        Löschung dieser Daten zu verlangen, Einwilligungen zu widerrufen, die Einschränkung der Verarbeitung
                                        zu verlangen sowie Beschwerde bei der zuständigen Aufsichtsbehörde einzulegen.
                                    </p>
                                </div>
                            </div>

                            <h3 className="text-xl font-medium mb-3">Analyse-Tools und Tools von Drittanbietern</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Beim Besuch dieser Website kann Ihr Surf-Verhalten statistisch ausgewertet werden, vor allem mit
                                sogenannten Analyseprogrammen.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">2. Hosting</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">Diese Website wird extern gehostet:</p>

                            <h3 className="text-xl font-medium mb-3">Hoster</h3>
                            <div className="text-muted-foreground space-y-1">
                                <p>Vercel Inc.</p>
                                <p>440 N Barranca Avenue #4133</p>
                                <p>Covina, CA 91723</p>
                                <p>United States</p>
                            </div>

                            <h3 className="text-xl font-medium mb-3 mt-4">Rechtsgrundlage</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Das Hosting erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung) und Art. 6 Abs. 1
                                lit. f DSGVO (sichere, effiziente Bereitstellung). Sofern Einwilligung abgefragt wird, ist Art. 6 Abs. 1
                                lit. a DSGVO i. V. m. § 25 Abs. 1 TDDDG die Grundlage.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Auftragsverarbeitung</h3>
                            <p className="text-muted-foreground leading-relaxed">Es besteht ein AV-Vertrag mit Vercel gemäß DSGVO.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">
                                3. Allgemeine Hinweise und Pflichtinformationen
                            </h2>

                            <h3 className="text-xl font-medium mb-3">Datenschutz</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Wir nehmen den Schutz Ihrer persönlichen Daten sehr ernst und behandeln diese vertraulich und nach den
                                gesetzlichen Vorschriften.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Hinweis zur verantwortlichen Stelle</h3>
                            <div className="text-muted-foreground space-y-1 mb-4">
                                <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
                                <p className="mt-2">Dominik Ulbricht</p>
                                <p>Am Schanzenbach 55</p>
                                <p>04746 Hartha OT Gersdorf</p>
                                <p>Tel: 01624399616</p>
                                <p>E-Mail: ulbrichtdominik565@gmail.com</p>
                            </div>

                            <h3 className="text-xl font-medium mb-3">Speicherdauer</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Daten werden gelöscht, sobald der Zweck entfällt, es sei denn, gesetzliche Aufbewahrungspflichten
                                bestehen.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Rechtsgrundlagen der Verarbeitung</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                                <li>Art. 6 Abs. 1 lit. a DSGVO: Einwilligung</li>
                                <li>Art. 6 Abs. 1 lit. b DSGVO: Vertragserfüllung</li>
                                <li>Art. 6 Abs. 1 lit. c DSGVO: rechtliche Verpflichtung</li>
                                <li>Art. 6 Abs. 1 lit. f DSGVO: berechtigtes Interesse</li>
                            </ul>

                            <h3 className="text-xl font-medium mb-3">Ihre Rechte</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                                <li>Widerruf erteilter Einwilligungen</li>
                                <li>Widerspruchsrecht gegen Verarbeitung nach Art. 6 Abs. 1 lit. e/f DSGVO</li>
                                <li>Beschwerderecht bei der Aufsichtsbehörde</li>
                                <li>Recht auf Datenübertragbarkeit</li>
                                <li>Auskunft, Berichtigung, Löschung, Einschränkung</li>
                            </ul>

                            <h3 className="text-xl font-medium mb-3">SSL-/TLS-Verschlüsselung</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Diese Seite nutzt aus Sicherheitsgründen SSL-/TLS-Verschlüsselung.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">4. Datenerfassung auf dieser Website</h2>

                            <h3 className="text-xl font-medium mb-3">Server-Log-Dateien</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Der Provider erhebt automatisch Informationen: Browsertyp, Version, Betriebssystem, Referrer-URL,
                                Hostname, Uhrzeit, IP-Adresse.
                            </p>
                            <p className="text-muted-foreground leading-relaxed mb-4">Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO.</p>

                            <h3 className="text-xl font-medium mb-3">Anfrage per E-Mail, Telefon oder Telefax</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Daten aus Anfragen werden zur Bearbeitung gespeichert (Art. 6 Abs. 1 lit. b DSGVO, bei berechtigtem
                                Interesse Art. 6 Abs. 1 lit. f DSGVO).
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">5. Soziale Medien & Gewinnspiele</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Wir betreiben Social-Media-Profile, insbesondere auf X (Twitter) und Telegram, um mit unserer Community
                                zu kommunizieren und Aktionen wie Gewinnspiele durchzuführen.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Datenverarbeitung im Rahmen von Social-Media-Profilen</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Wenn Sie mit unseren Profilen interagieren (z. B. durch Kommentare, Direktnachrichten, Likes),
                                verarbeiten die jeweiligen Plattformbetreiber technisch notwendige Daten (z. B. IP-Adresse,
                                Geräteinformationen) sowie Ihre öffentlich sichtbaren Profilinformationen. Diese Plattformen sind eigene
                                Verantwortliche; bitte beachten Sie deren Datenschutzerklärungen.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Gewinnspiele / Aktionen (Kryptowährungen)</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Bei Teilnahme an von uns veranstalteten Gewinnspielen erheben und verarbeiten wir — soweit erforderlich
                                — folgende personenbezogene Daten:
                            </p>
                            <ul className="list-disc list-inside text-muted-foreground space-y-1 mb-4">
                                <li>Wallet-Adresse (z. B. Solana-Adresse)</li>
                                <li>Öffentlicher Social-Media-Benutzername (X-Handle / Telegram-Name)</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Wir fragen keine postalischen Adressen, keine echten Namen und keine sensiblen Daten ab. Die
                                Wallet-Adresse dient ausschließlich zur Auszahlung des Gewinns. Der Social-Media-Name dient zur
                                Identifikation des Teilnehmers.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Rechtsgrundlage</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Die Verarbeitung erfolgt zur Durchführung und Abwicklung des Gewinnspiels (Art. 6 Abs. 1 lit. b DSGVO).
                                Ergänzend können einzelne Verarbeitungen auf Art. 6 Abs. 1 lit. a DSGVO (Einwilligung) beruhen.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Speicherdauer</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Daten, die ausschließlich zur Durchführung des Gewinnspiels erhoben wurden, werden nach Abschluss und
                                Ablauf möglicher Prüfzeiträume bis spätestens 3 Monate nach Auszahlung gelöscht, es sei denn,
                                gesetzliche Aufbewahrungspflichten bestehen.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Hinweis zu Wallet-Adressen</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Wallet-Adressen gelten technisch als pseudonym. Dennoch behandeln wir sie als personenbezogene Daten und
                                verarbeiten sie entsprechend der DSGVO.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">6. Blockchain-Interaktionen (Swap & Rewards)</h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Unsere Website bietet die Möglichkeit, über eine Schnittstelle (Web3-Verbindung) die Kryptowährung
                                Solana (SOL) gegen unseren Token Luxor (LXR) zu tauschen. Hierbei werden folgende Verarbeitungsvorgänge
                                durchgeführt:
                            </p>

                            <h3 className="text-xl font-medium mb-3">Verarbeitungsvorgänge</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
                                <li>
                                    Um die Funktion nutzen zu können, ist es erforderlich, dass Sie Ihre Wallet-Adresse mit unserer
                                    Website und/oder dem zugrundeliegenden Smart Contract verbinden.
                                </li>
                                <li>
                                    Bei einem Tauschvorgang werden die eingesetzten Solana (SOL) in den Smart Contract übertragen und die
                                    erworbenen LXR-Token direkt in Ihre Wallet gutgeschrieben.
                                </li>
                                <li>
                                    Transaktionsdaten (z. B. Wallet-Adresse, Menge der Tokens, Zeitpunkt) werden dauerhaft und öffentlich
                                    auf der Blockchain gespeichert.
                                </li>
                                <li>
                                    Aus den durch den Smart Contract verwalteten Vorgängen können Rewards in Form von LXR entstehen, die
                                    Sie durch erneutes Verbinden Ihrer Wallet abrufen („Claim") können.
                                </li>
                            </ul>

                            <h3 className="text-xl font-medium mb-3">Rechtsgrundlage</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Die Verarbeitung Ihrer Wallet-Adresse sowie der Transaktionsdaten erfolgt zur Durchführung des
                                gewünschten Tausch- und Reward-Vorgangs (Art. 6 Abs. 1 lit. b DSGVO).
                            </p>

                            <h3 className="text-xl font-medium mb-3">Besonderheiten von Blockchain-Transaktionen</h3>
                            <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
                                <li>Wallet-Adressen gelten datenschutzrechtlich als pseudonyme Daten.</li>
                                <li>
                                    Alle Transaktionen sind öffentlich und dauerhaft auf der Blockchain einsehbar; eine Löschung ist
                                    technisch nicht möglich.
                                </li>
                                <li>
                                    Wir speichern Wallet-Adressen nicht dauerhaft in eigenen Systemen, sondern verarbeiten sie nur, soweit
                                    es für die Nutzung des Smart Contracts erforderlich ist.
                                </li>
                            </ul>

                            <h3 className="text-xl font-medium mb-3">Empfänger & Weitergabe</h3>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Ihre Transaktionsdaten werden ausschließlich im Solana-Netzwerk sowie der dezentralen Handelsplattform
                                Raydium verarbeitet. Eine Weitergabe an Dritte außerhalb der Blockchain erfolgt nicht.
                            </p>

                            <h3 className="text-xl font-medium mb-3">Risiken</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Der Umgang mit Kryptowährungen und Smart Contracts birgt Risiken (z. B. Kursverluste, technische Fehler,
                                Sicherheitsrisiken im Wallet-Management). Nutzer tragen die volle Verantwortung für ihre Wallets und
                                privaten Schlüssel.
                            </p>
                        </section>
                    </div>
                </Card>
            </div>
        </div>
    )
}
