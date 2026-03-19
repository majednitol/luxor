import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function Imprint() {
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
                        <h1 className="text-3xl font-bold text-primary">Imprint (Legal Notice)</h1>
                    </div>
                    <div className="flex space-x-4 mb-6">
                        <Link href="/imprint">
                            <Button variant="default" size="sm">
                                English
                            </Button>
                        </Link>
                        <Link href="/imprint/de">
                            <Button variant="outline" size="sm">
                                Deutsch
                            </Button>
                        </Link>
                    </div>
                </div>

                <Card className="p-8 bg-card/90 border-border">
                    <div className="prose prose-invert max-w-none space-y-6">
                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">Responsible for the content of this website:</h2>
                            <div className="text-muted-foreground space-y-2 text-lg">
                                <p className="font-medium text-foreground">Dominik Ulbricht</p>
                                <p>Am Schanzenbach 55</p>
                                <p>04746 Hartha</p>
                                <p>Germany</p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">Contact</h2>
                            <div className="text-muted-foreground space-y-2 text-lg">
                                <p>
                                    <strong className="text-foreground">Phone:</strong> +49 162 4399616
                                </p>
                                <p>
                                    <strong className="text-foreground">E-Mail:</strong> ulbrichtdominik565@gmail.com
                                </p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-primary mb-4">
                                Content responsibility pursuant to § 18 (2) German State Media Treaty (MStV):
                            </h2>
                            <div className="text-muted-foreground space-y-2 text-lg">
                                <p className="font-medium text-foreground">Dominik Ulbricht</p>
                                <p>Am Schanzenbach 55</p>
                                <p>04746 Hartha OT Gersdorf</p>
                                <p>Germany</p>
                            </div>
                        </section>

                        <section className="mt-8 p-6 bg-muted/20 rounded-lg border border-border/30">
                            <h3 className="text-xl font-medium text-primary mb-3">Disclaimer</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                The information provided on this website is for general informational purposes only. While we strive to
                                keep the information up to date and correct, we make no representations or warranties of any kind,
                                express or implied, about the completeness, accuracy, reliability, suitability, or availability with
                                respect to the website or the information contained on the website for any purpose.
                            </p>
                        </section>
                    </div>
                </Card>
            </div>
        </div>
    )
}
