import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function ImprintPage() {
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
                        <Link href="/impressum" className="text-muted-foreground hover:text-accent transition-colors">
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
                        <h1 className="text-4xl font-bold mb-4">Imprint (Legal Notice)</h1>
                        <p className="text-muted-foreground">Legal information according to German law</p>
                    </div>

                    <div className="space-y-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>Responsible for the content of this website</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-muted-foreground">
                                    <p>
                                        Dominik Ulbricht
                                        <br />
                                        Am Schanzenbach 55
                                        <br />
                                        04746 Hartha OT Gersdorf
                                        <br />
                                        Germany
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Contact</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-muted-foreground space-y-2">
                                    <p>
                                        <strong>Phone:</strong> +49 162 4399616
                                    </p>
                                    <p>
                                        <strong>E-Mail:</strong> ulbrichtdominik565@gmail.com
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Content responsibility pursuant to § 18 (2) German State Media Treaty (MStV)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-muted-foreground">
                                    <p>
                                        Dominik Ulbricht
                                        <br />
                                        Am Schanzenbach 55
                                        <br />
                                        04746 Hartha OT Gersdorf
                                        <br />
                                        Germany
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Disclaimer</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2">Liability for Content</h4>
                                    <p className="text-muted-foreground">
                                        As service providers, we are liable for own contents of these websites according to Sec. 7, Para. 1
                                        German Telemedia Act (TMG). However, according to Sec. 8 to 10 German Telemedia Act (TMG), service
                                        providers are not under obligation to permanently monitor submitted or stored information or to
                                        search for evidences that indicate illegal activities.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Liability for Links</h4>
                                    <p className="text-muted-foreground">
                                        Our offer includes links to external third party websites. We have no influence on the contents of
                                        those websites, therefore we cannot guarantee for those contents. Providers or administrators of
                                        linked websites are always responsible for their own contents.
                                    </p>
                                </div>

                                <div>
                                    <h4 className="font-semibold mb-2">Copyright</h4>
                                    <p className="text-muted-foreground">
                                        Contents and compilations published on these websites by the providers are subject to German
                                        copyright laws. Reproduction, editing, distribution as well as the use of any kind outside the scope
                                        of the copyright law require a written permission of the author or originator.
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
