import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function ImpressumPage() {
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
                        <Link href="/imprint" className="text-muted-foreground hover:text-accent transition-colors">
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
                        <h1 className="text-4xl font-bold mb-4">Impressum</h1>
                        <p className="text-muted-foreground">Angaben gemäß deutschem Recht</p>
                    </div>

                    <div className="space-y-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>Verantwortlich für die Inhalte dieser Website ist</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-muted-foreground">
                                    <p>
                                        Dominik Ulbricht
                                        <br />
                                        Am Schanzenbach 55
                                        <br />
                                        04746 Hartha OT Gersdorf
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Kontakt</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-muted-foreground space-y-2">
                                    <p>
                                        <strong>Telefon:</strong> 01624399616
                                    </p>
                                    <p>
                                        <strong>E-Mail:</strong> ulbrichtdominik565@gmail.com
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Inhaltlich verantwortlich gemäß § 18 Abs. 2 MStV</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-muted-foreground">
                                    <p>
                                        Dominik Ulbricht
                                        <br />
                                        Am Schanzenbach 55
                                        <br />
                                        04746 Hartha OT Gersdorf
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Haftungsausschluss</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Haftung für Inhalte</h4>
                                    <p className="text-muted-foreground">
                                        Als Diensteanbieter sind wir gemäß § 7 Abs.1 TMG für eigene Inhalte auf diesen Seiten nach den
                                        allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht
                                        unter der Verpflichtung, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach
                                        Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Haftung für Links</h4>
                                    <p className="text-muted-foreground">
                                        Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss
                                        haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte
                                        der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Urheberrecht</h4>
                                    <p className="text-muted-foreground">
                                        Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem
                                        deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung
                                        außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors
                                        bzw. Erstellers.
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
