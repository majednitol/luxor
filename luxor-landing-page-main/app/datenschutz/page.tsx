import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function DatenschutzPage() {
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
                        <Link href="/privacy" className="text-muted-foreground hover:text-accent transition-colors">
                            English
                        </Link>
                        <Button asChild variant="outline">
                            <Link href="/">Zurück zur Startseite</Link>
                        </Button>
                    </div>
                </div>
            </nav>

            <div className="pt-24 pb-16 px-4">
                <div className="container mx-auto max-w-4xl">
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold mb-4">Datenschutzerklärung</h1>
                        <p className="text-muted-foreground">Zuletzt aktualisiert: Januar 2025</p>
                    </div>

                    <div className="space-y-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>1. Datenschutz auf einen Blick</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Allgemeine Hinweise</h4>
                                    <p className="text-muted-foreground">
                                        Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen
                                        Daten passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen
                                        Sie persönlich identifiziert werden können. Ausführliche Informationen zum Thema Datenschutz
                                        entnehmen Sie unserer unter diesem Text aufgeführten Datenschutzerklärung.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Datenerfassung auf dieser Website</h4>
                                    <div className="space-y-2 text-muted-foreground">
                                        <p>
                                            <strong>Wer ist verantwortlich für die Datenerfassung auf dieser Website?</strong>
                                            <br />
                                            Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten
                                            können Sie dem Abschnitt „Hinweis zur Verantwortlichen Stelle" in dieser Datenschutzerklärung
                                            entnehmen.
                                        </p>

                                        <p>
                                            <strong>Wie erfassen wir Ihre Daten?</strong>
                                            <br />
                                            Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen (z. B. Eingaben im
                                            Kontaktformular). Andere Daten werden automatisch oder nach Ihrer Einwilligung beim Besuch der
                                            Website durch unsere IT-Systeme erfasst (z. B. Browser, Betriebssystem, Uhrzeit).
                                        </p>

                                        <p>
                                            <strong>Wofür nutzen wir Ihre Daten?</strong>
                                            <br />
                                            Ein Teil der Daten wird erhoben, um eine fehlerfreie Bereitstellung der Website zu gewährleisten.
                                            Andere Daten können zur Analyse des Nutzerverhaltens verwendet werden. Sofern über die Website
                                            Verträge geschlossen oder angebahnt werden können, werden die übermittelten Daten auch für
                                            Vertragsangebote, Bestellungen oder Auftragsanfragen verarbeitet.
                                        </p>

                                        <p>
                                            <strong>Welche Rechte haben Sie bezüglich Ihrer Daten?</strong>
                                            <br />
                                            Sie haben jederzeit das Recht, unentgeltlich Auskunft über Herkunft, Empfänger und Zweck Ihrer
                                            gespeicherten personenbezogenen Daten zu erhalten. Außerdem haben Sie das Recht, Berichtigung oder
                                            Löschung dieser Daten zu verlangen, Einwilligungen zu widerrufen, die Einschränkung der
                                            Verarbeitung zu verlangen sowie Beschwerde bei der zuständigen Aufsichtsbehörde einzulegen.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Analyse-Tools und Tools von Drittanbietern</h4>
                                    <p className="text-muted-foreground">
                                        Beim Besuch dieser Website kann Ihr Surf-Verhalten statistisch ausgewertet werden, vor allem mit
                                        sogenannten Analyseprogrammen.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>2. Hosting</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-muted-foreground">Diese Website wird extern gehostet:</p>

                                <div>
                                    <h4 className="font-semibold mb-2">Hoster</h4>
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
                                    <h4 className="font-semibold mb-2">Rechtsgrundlage</h4>
                                    <p className="text-muted-foreground">
                                        Das Hosting erfolgt auf Grundlage von Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung) und Art. 6 Abs.
                                        1 lit. f DSGVO (sichere, effiziente Bereitstellung). Sofern Einwilligung abgefragt wird, ist Art. 6
                                        Abs. 1 lit. a DSGVO i. V. m. § 25 Abs. 1 TDDDG die Grundlage.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Auftragsverarbeitung</h4>
                                    <p className="text-muted-foreground">Es besteht ein AV-Vertrag mit Vercel gemäß DSGVO.</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>3. Allgemeine Hinweise und Pflichtinformationen</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Datenschutz</h4>
                                    <p className="text-muted-foreground">
                                        Wir nehmen den Schutz Ihrer persönlichen Daten sehr ernst und behandeln diese vertraulich und nach
                                        den gesetzlichen Vorschriften.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Hinweis zur verantwortlichen Stelle</h4>
                                    <div className="text-muted-foreground">
                                        <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
                                        <p className="mt-2">
                                            Dominik Ulbricht
                                            <br />
                                            Am Schanzenbach 55
                                            <br />
                                            04746 Hartha OT Gersdorf
                                            <br />
                                            Tel: 01624399616
                                            <br />
                                            E-Mail: ulbrichtdominik565@gmail.com
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Speicherdauer</h4>
                                    <p className="text-muted-foreground">
                                        Daten werden gelöscht, sobald der Zweck entfällt, es sei denn, gesetzliche Aufbewahrungspflichten
                                        bestehen.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Rechtsgrundlagen der Verarbeitung</h4>
                                    <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                                        <li>Art. 6 Abs. 1 lit. a DSGVO: Einwilligung</li>
                                        <li>Art. 6 Abs. 1 lit. b DSGVO: Vertragserfüllung</li>
                                        <li>Art. 6 Abs. 1 lit. c DSGVO: rechtliche Verpflichtung</li>
                                        <li>Art. 6 Abs. 1 lit. f DSGVO: berechtigtes Interesse</li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Ihre Rechte</h4>
                                    <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                                        <li>Widerruf erteilter Einwilligungen</li>
                                        <li>Widerspruchsrecht gegen Verarbeitung nach Art. 6 Abs. 1 lit. e/f DSGVO</li>
                                        <li>Beschwerderecht bei der Aufsichtsbehörde</li>
                                        <li>Recht auf Datenübertragbarkeit</li>
                                        <li>Auskunft, Berichtigung, Löschung, Einschränkung</li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">SSL-/TLS-Verschlüsselung</h4>
                                    <p className="text-muted-foreground">
                                        Diese Seite nutzt aus Sicherheitsgründen SSL-/TLS-Verschlüsselung.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>4. Datenerfassung auf dieser Website</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Server-Log-Dateien</h4>
                                    <p className="text-muted-foreground">
                                        Der Provider erhebt automatisch Informationen: Browsertyp, Version, Betriebssystem, Referrer-URL,
                                        Hostname, Uhrzeit, IP-Adresse.
                                        <br />
                                        Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Anfrage per E-Mail, Telefon oder Telefax</h4>
                                    <p className="text-muted-foreground">
                                        Daten aus Anfragen werden zur Bearbeitung gespeichert (Art. 6 Abs. 1 lit. b DSGVO, bei berechtigtem
                                        Interesse Art. 6 Abs. 1 lit. f DSGVO).
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>5. Soziale Medien & Gewinnspiele</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-muted-foreground">
                                    Wir betreiben Social-Media-Profile, insbesondere auf X (Twitter) und Telegram, um mit unserer
                                    Community zu kommunizieren und Aktionen wie Gewinnspiele durchzuführen.
                                </p>

                                <div>
                                    <h4 className="font-semibold mb-2">Datenverarbeitung im Rahmen von Social-Media-Profilen</h4>
                                    <p className="text-muted-foreground">
                                        Wenn Sie mit unseren Profilen interagieren (z. B. durch Kommentare, Direktnachrichten, Likes),
                                        verarbeiten die jeweiligen Plattformbetreiber technisch notwendige Daten (z. B. IP-Adresse,
                                        Geräteinformationen) sowie Ihre öffentlich sichtbaren Profilinformationen. Diese Plattformen sind
                                        eigene Verantwortliche; bitte beachten Sie deren Datenschutzerklärungen.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Gewinnspiele / Aktionen (Kryptowährungen)</h4>
                                    <div className="text-muted-foreground space-y-2">
                                        <p>
                                            Bei Teilnahme an von uns veranstalteten Gewinnspielen erheben und verarbeiten wir — soweit
                                            erforderlich — folgende personenbezogene Daten:
                                        </p>
                                        <ul className="list-disc pl-6">
                                            <li>Wallet-Adresse (z. B. Solana-Adresse)</li>
                                            <li>Öffentlicher Social-Media-Benutzername (X-Handle / Telegram-Name)</li>
                                        </ul>
                                        <p>
                                            Wir fragen keine postalischen Adressen, keine echten Namen und keine sensiblen Daten ab. Die
                                            Wallet-Adresse dient ausschließlich zur Auszahlung des Gewinns. Der Social-Media-Name dient zur
                                            Identifikation des Teilnehmers.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Rechtsgrundlage</h4>
                                    <p className="text-muted-foreground">
                                        Die Verarbeitung erfolgt zur Durchführung und Abwicklung des Gewinnspiels (Art. 6 Abs. 1 lit. b
                                        DSGVO). Ergänzend können einzelne Verarbeitungen auf Art. 6 Abs. 1 lit. a DSGVO (Einwilligung)
                                        beruhen.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Speicherdauer</h4>
                                    <p className="text-muted-foreground">
                                        Daten, die ausschließlich zur Durchführung des Gewinnspiels erhoben wurden, werden nach Abschluss
                                        und Ablauf möglicher Prüfzeiträume bis spätestens 3 Monate nach Auszahlung gelöscht, es sei denn,
                                        gesetzliche Aufbewahrungspflichten bestehen.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Hinweis zu Wallet-Adressen</h4>
                                    <p className="text-muted-foreground">
                                        Wallet-Adressen gelten technisch als pseudonym. Dennoch behandeln wir sie als personenbezogene Daten
                                        und verarbeiten sie entsprechend der DSGVO.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>6. Blockchain-Interaktionen (Swap & Rewards)</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-muted-foreground">
                                    Unsere Website bietet die Möglichkeit, über eine Schnittstelle (Web3-Verbindung) die Kryptowährung
                                    Solana (SOL) gegen unseren Token Luxor (LXR) zu tauschen. Hierbei werden folgende
                                    Verarbeitungsvorgänge durchgeführt:
                                </p>

                                <div>
                                    <h4 className="font-semibold mb-2">Verarbeitungsvorgänge</h4>
                                    <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                                        <li>
                                            Um die Funktion nutzen zu können, ist es erforderlich, dass Sie Ihre Wallet-Adresse mit unserer
                                            Website und/oder dem zugrundeliegenden Smart Contract verbinden.
                                        </li>
                                        <li>
                                            Bei einem Tauschvorgang werden die eingesetzten Solana (SOL) in den Smart Contract übertragen und
                                            die erworbenen LXR-Token direkt in Ihre Wallet gutgeschrieben.
                                        </li>
                                        <li>
                                            Transaktionsdaten (z. B. Wallet-Adresse, Menge der Tokens, Zeitpunkt) werden dauerhaft und
                                            öffentlich auf der Blockchain gespeichert.
                                        </li>
                                        <li>
                                            Aus den durch den Smart Contract verwalteten Vorgängen können Rewards in Form von LXR entstehen,
                                            die Sie durch erneutes Verbinden Ihrer Wallet abrufen („Claim") können.
                                        </li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Rechtsgrundlage</h4>
                                    <p className="text-muted-foreground">
                                        Die Verarbeitung Ihrer Wallet-Adresse sowie der Transaktionsdaten erfolgt zur Durchführung des
                                        gewünschten Tausch- und Reward-Vorgangs (Art. 6 Abs. 1 lit. b DSGVO).
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Besonderheiten von Blockchain-Transaktionen</h4>
                                    <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                                        <li>Wallet-Adressen gelten datenschutzrechtlich als pseudonyme Daten.</li>
                                        <li>
                                            Alle Transaktionen sind öffentlich und dauerhaft auf der Blockchain einsehbar; eine Löschung ist
                                            technisch nicht möglich.
                                        </li>
                                        <li>
                                            Wir speichern Wallet-Adressen nicht dauerhaft in eigenen Systemen, sondern verarbeiten sie nur,
                                            soweit es für die Nutzung des Smart Contracts erforderlich ist.
                                        </li>
                                    </ul>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Empfänger & Weitergabe</h4>
                                    <p className="text-muted-foreground">
                                        Ihre Transaktionsdaten werden ausschließlich im Solana-Netzwerk sowie der dezentralen
                                        Handelsplattform Raydium verarbeitet. Eine Weitergabe an Dritte außerhalb der Blockchain erfolgt
                                        nicht.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Risiken</h4>
                                    <p className="text-muted-foreground">
                                        Der Umgang mit Kryptowährungen und Smart Contracts birgt Risiken (z. B. Kursverluste, technische
                                        Fehler, Sicherheitsrisiken im Wallet-Management). Nutzer tragen die volle Verantwortung für ihre
                                        Wallets und privaten Schlüssel.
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
