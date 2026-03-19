import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function ImprintDE() {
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
                        <h1 className="text-3xl font-bold text-primary">Impressum</h1>
                    </div>
                    <div className="flex space-x-4 mb-6">
                        <Link href="/imprint">
                            <Button variant="outline" size="sm">
                                English
                            </Button>
                        </Link>
                        <Link href="/imprint/de">
                            <Button variant="default" size="sm">
                                Deutsch
                            </Button>
                        </Link>
                    </div>
                </div>

                <Card className="p-8 bg-card/90 border-border">
                    <div className="prose prose-invert max-w-none space-y-6">
                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">
                                Verantwortlich für die Inhalte dieser Website ist:
                            </h2>
                            <div className="text-muted-foreground space-y-2 text-lg">
                                <p className="font-medium text-foreground">Dominik Ulbricht</p>
                                <p>Am Schanzenbach 55</p>
                                <p>04746 Hartha</p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">Kontakt</h2>
                            <div className="text-muted-foreground space-y-2 text-lg">
                                <p>
                                    <strong className="text-foreground">Telefon:</strong> 01624399616
                                </p>
                                <p>
                                    <strong className="text-foreground">E-Mail:</strong> ulbrichtdominik565@gmail.com
                                </p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">
                                Inhaltlich verantwortlich gemäß § 18 Abs. 2 MStV
                            </h2>
                            <div className="text-muted-foreground space-y-2 text-lg">
                                <p className="font-medium text-foreground">Dominik Ulbricht</p>
                                <p>Am Schanzenbach 55</p>
                                <p>04746 Hartha OT Gersdorf</p>
                            </div>
                        </section>

                        <section className="mt-8 p-6 bg-muted/20 rounded-lg border border-border/30">
                            <h3 className="text-xl font-medium text-primary mb-3">Haftungsausschluss</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                Die Informationen auf dieser Website dienen nur zu allgemeinen Informationszwecken. Obwohl wir uns
                                bemühen, die Informationen aktuell und korrekt zu halten, übernehmen wir keine ausdrücklichen oder
                                stillschweigenden Garantien oder Gewährleistungen jeglicher Art bezüglich der Vollständigkeit,
                                Genauigkeit, Zuverlässigkeit, Eignung oder Verfügbarkeit der Website oder der auf der Website
                                enthaltenen Informationen für irgendeinen Zweck.
                            </p>
                        </section>
                    </div>
                </Card>
            </div>
        </div>
    )
}
