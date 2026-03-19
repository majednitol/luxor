"use client"

import { useState } from 'react';

import {
  ArrowRight,
  Shield,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function LuxorLandingPage() {
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false)

  const links = {
    launchApp: process.env.NEXT_PUBLIC_LAUNCH_APP_URL || "https://luxor-swap.vercel.app/",
    whitepaper: process.env.NEXT_PUBLIC_WHITEPAPER_URL || "#",
    discord: process.env.NEXT_PUBLIC_DISCORD_URL || "#",
    twitter: process.env.NEXT_PUBLIC_TWITTER_URL || "#",
    telegram: process.env.NEXT_PUBLIC_TELEGRAM_URL || "#",
    github: process.env.NEXT_PUBLIC_GITHUB_URL || "#",
    documentation: process.env.NEXT_PUBLIC_DOCUMENTATION_URL || "#",
    blog: process.env.NEXT_PUBLIC_BLOG_URL || "#",
    support: process.env.NEXT_PUBLIC_SUPPORT_URL || "#",
    legal: process.env.NEXT_PUBLIC_LEGAL_URL || "#",
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center border-2 border-accent/30">
              <Image src="/images/lxr-logo.png" alt="Luxor Logo" width={24} height={24} className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-foreground">LXR Network</span>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#staking" className="text-muted-foreground hover:text-accent transition-colors">
              Staking
            </a>
            <a href="#tokenomics" className="text-muted-foreground hover:text-accent transition-colors">
              Tokenomics
            </a>
            <a href="#community" className="text-muted-foreground hover:text-accent transition-colors">
              Community
            </a>
            <a href="#roadmap" className="text-muted-foreground hover:text-accent transition-colors">
              Roadmap
            </a>
          </div>
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <a href={links.launchApp} target="_blank" rel="noopener noreferrer">
              Launch App
            </a>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-6">
              <Badge className="bg-accent/40 text-background border-accent/50 font-medium">
                Revolutionary Staking Protocol
              </Badge>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center lg:gap-12">
              {/* Video Section - Left side on desktop */}
              <div className="lg:w-1/2 mb-8 lg:mb-0">
                <div className="max-w-lg md:max-w-xl lg:max-w-none mx-auto">
                  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20 p-1">
                    <div className="relative rounded-xl overflow-hidden bg-background">
                      <video className="w-full h-auto" autoPlay loop muted playsInline>
                        <source src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WhatsApp%20Video%202025-09-10%20at%2010.54.31-Z9r5OAf2aKW4o2P82VmBJuOM7H1B6s.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Section - Right side on desktop */}
              <div className="lg:w-1/2 text-center lg:text-left">
                <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
                  Rethinking <span className="text-accent">Blockchain Staking</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground mb-8 text-pretty">
                  LXR Network introduces a deflationary staking model that drives sustainable value growth while
                  rewarding ecosystem contributors through innovative hold-to-stake mechanics.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 lg:justify-start justify-center">
                  <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground group">
                    <a href={links.launchApp} target="_blank" rel="noopener noreferrer">
                      Start Staking
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                  >
                    <a href={links.whitepaper} target="_blank" rel="noopener noreferrer">
                      Read Whitepaper
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating geometric shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-32 h-32 border-2 border-accent/20 rotate-45 animate-pulse"></div>
          <div className="absolute top-1/3 right-1/4 w-24 h-24 border-2 border-primary/20 rotate-12 animate-bounce"></div>
          <div className="absolute bottom-1/4 left-1/3 w-20 h-20 border-2 border-accent/30 -rotate-12"></div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/40 text-background border-primary/50 font-medium">Why Choose</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose LXR Network?</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Experience the future of staking with our innovative approach to sustainable value creation
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card border-border hover:border-accent/50 transition-colors group">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/30 transition-colors">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Deflationary Model</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Fixed 10M supply with automated buybacks creating natural price appreciation through scarcity
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-accent/50 transition-colors group">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-accent/30 transition-colors">
                  <Zap className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-xl">Hold-to-Stake</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Simply hold LXR in your wallet - no manual staking required. Automatic reward distribution weekly
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-accent/50 transition-colors group">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/30 transition-colors">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Contributor Rewards</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Developers, creators, and community members earn enhanced staking rewards for ecosystem contributions
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-accent/50 transition-colors group">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-accent/30 transition-colors">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-xl">Solana Powered</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Built on Solana for high-speed, low-cost transactions with proven security and scalability
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Staking Mechanism */}
      <section id="staking" className="py-16 px-4 bg-card/30">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-primary/40 text-background border-primary/50 font-medium">
                Staking Mechanism
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Revolutionary Hold-to-Stake Protocol</h2>
              <p className="text-muted-foreground text-lg mb-6">
                LXR Network eliminates complex staking procedures. Simply hold LXR tokens in your wallet and
                automatically participate in our deflationary staking mechanism.
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center mt-1">
                    <span className="text-xs text-primary-foreground font-bold">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Swap SOL for LXR</h4>
                    <p className="text-muted-foreground">
                      Exchange SOL directly on our platform with early adopter bonuses
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center mt-1">
                    <span className="text-xs text-accent-foreground font-bold">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Automatic Staking</h4>
                    <p className="text-muted-foreground">
                      Your LXR holdings are automatically tracked for staking rewards
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center mt-1">
                    <span className="text-xs text-primary-foreground font-bold">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Weekly Rewards</h4>
                    <p className="text-muted-foreground">Claim your staking rewards weekly from automated buybacks</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-center text-2xl">Staking Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2">10M</div>
                    <div className="text-muted-foreground">Fixed Token Supply</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent mb-1">5M</div>
                      <div className="text-sm text-muted-foreground">Staking Pool</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent mb-1">100K</div>
                      <div className="text-sm text-muted-foreground">Initial Liquidity</div>
                    </div>
                  </div>
                  <div className="text-center pt-4 border-t border-border">
                    <div className="text-lg font-semibold text-foreground mb-1">Early Adopter Bonus</div>
                    <div className="text-accent font-bold">+10% Better Swap Rate</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Tokenomics */}
      <section id="tokenomics" className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-accent/40 text-background border-accent/50 font-medium">Tokenomics</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Deflationary by Design</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Our tokenomics create sustainable value growth through scarcity and reward active participation
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-xl text-center">Token Allocation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Staking Pool</span>
                  <span className="font-semibold text-primary">50%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Reserve Treasury</span>
                  <span className="font-semibold text-accent">10%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Founder Holdings</span>
                  <span className="font-semibold text-accent">10%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Initial Liquidity</span>
                  <span className="font-semibold text-primary">1%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Community Rewards</span>
                  <span className="font-semibold text-accent">29%</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-xl text-center">Buyback Mechanism</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary mb-2">Automated</div>
                  <p className="text-muted-foreground text-sm">SOL staking rewards fund continuous LXR buybacks</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent mb-2">Weekly</div>
                  <p className="text-muted-foreground text-sm">Regular reward distribution to all holders</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary mb-2">Deflationary</div>
                  <p className="text-muted-foreground text-sm">Reduces circulating supply over time</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-xl text-center">Value Growth</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent mb-2">2x</div>
                  <p className="text-muted-foreground text-sm">Price doubles when staking pool halves</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary mb-2">Scarcity</div>
                  <p className="text-muted-foreground text-sm">Fixed supply creates natural appreciation</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent mb-2">Compound</div>
                  <p className="text-muted-foreground text-sm">Rewards compound through reinvestment</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section id="community" className="py-16 px-4 bg-card/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/40 text-background border-primary/50 font-medium">Community</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Built by the Community</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Join developers, creators, and innovators building the future of decentralized staking
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="text-xl">Developers</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Build tools, dApps, and integrations for the LXR Network ecosystem and earn enhanced staking rewards.
                </p>
                <Button
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
                >
                  Start Building
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-accent/50 transition-colors">
              <CardHeader>
                <CardTitle className="text-xl">Content Creators</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Create educational content, tutorials, and promote LXR Network to earn ongoing staking rewards.
                </p>
                <Button
                  variant="outline"
                  className="border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
                >
                  Join Creators
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="text-xl">Community Advocates</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Help grow the LXR Network community through engagement and advocacy, earning rewards for your
                  contributions.
                </p>
                <Button
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
                >
                  Get Involved
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-accent/40 text-background border-accent/50 font-medium">Roadmap</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">The Future of LXR Network</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Our journey towards becoming the leading decentralized staking ecosystem
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-foreground font-bold">Q1</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Launch & Community Building</h3>
                  <p className="text-muted-foreground">
                    Deploy LXR token, activate staking mechanism, and launch contributor contests
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-accent-foreground font-bold">Q2</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">On-Chain Governance</h3>
                  <p className="text-muted-foreground">
                    Implement token-weighted voting system and community-driven decision making
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-foreground font-bold">Q3</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Cross-Chain Expansion</h3>
                  <p className="text-muted-foreground">
                    Bridge to Ethereum and other chains, expanding utility and staking opportunities
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-accent-foreground font-bold">Q4</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Ecosystem Growth</h3>
                  <p className="text-muted-foreground">
                    Launch dApps, NFT integration, and explore blockchain gaming opportunities
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-primary/10 to-accent/10">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Join the Revolution?</h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
            Start earning rewards today with LXR Network's innovative hold-to-stake mechanism
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground group">
              <a href={links.launchApp} target="_blank" rel="noopener noreferrer">
                Launch App
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-accent text-accent hover:bg-accent hover:text-accent-foreground bg-transparent"
            >
              <a href={links.discord} target="_blank" rel="noopener noreferrer">
                Join Community
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-accent/20 rounded-full flex items-center justify-center border-2 border-accent/30">
                  <Image src="/images/lxr-logo.png" alt="Luxor Logo" width={20} height={20} className="w-5 h-5" />
                </div>
                <span className="text-lg font-bold">LXR Network</span>
              </div>
              <p className="text-muted-foreground text-sm">
                Revolutionizing blockchain staking through innovative deflationary mechanisms and community rewards.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Protocol</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#staking" className="hover:text-accent transition-colors">
                    Staking
                  </a>
                </li>
                <li>
                  <a href="#tokenomics" className="hover:text-accent transition-colors">
                    Tokenomics
                  </a>
                </li>
                <li>
                  <a href="#roadmap" className="hover:text-accent transition-colors">
                    Governance
                  </a>
                </li>
                <li>
                  <a
                    href={links.whitepaper}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    Whitepaper
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Community</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a
                    href={links.discord}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    Discord
                  </a>
                </li>
                <li>
                  <a
                    href={links.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    X (formerly Twitter)
                  </a>
                </li>
                <li>
                  <a
                    href={links.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    Telegram
                  </a>
                </li>
                <li>
                  <a
                    href={links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a
                    href={links.documentation}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    Documentation
                  </a>
                </li>
                <li>
                  <a
                    href={links.blog}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    Blog
                  </a>
                </li>
                <li>
                  <a
                    href={links.support}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    Support
                  </a>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-accent transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/imprint" className="hover:text-accent transition-colors">
                    Imprint
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <p>&copy; 2025 LXR Network Protocol. All rights reserved.</p>
              <div className="flex items-center gap-4">
                <Link href="/datenschutz" className="hover:text-accent transition-colors underline">
                  Datenschutz
                </Link>
                <Link href="/impressum" className="hover:text-accent transition-colors underline">
                  Impressum
                </Link>
                <Dialog open={isDisclaimerOpen} onOpenChange={setIsDisclaimerOpen}>
                  <DialogTrigger asChild>
                    <button className="hover:text-accent transition-colors underline">Disclaimer</button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Disclaimer</DialogTitle>
                    </DialogHeader>
                    <div className="text-muted-foreground text-sm space-y-4">
                      <p>
                        The information provided on this website does not constitute investment advice, financial
                        advice, trading advice, or any other type of advice and should not be treated as such. The
                        content, including but not limited to token descriptions, mechanisms, or future plans, is for
                        informational purposes only and does not represent a binding promise or offer.
                      </p>
                      <p>
                        Participation in staking or interaction with any blockchain-based components involves
                        significant risk. By using this platform or interacting with the smart contracts, you
                        acknowledge and accept that:
                      </p>
                      <ul className="list-disc pl-6 space-y-1">
                        <li>You may lose part or all of your investment.</li>
                        <li>The token has no guaranteed value or return.</li>
                        <li>No liability is assumed for potential damages, losses, or incorrect information.</li>
                        <li>All users act independently and at their own risk.</li>
                      </ul>
                      <p>
                        We do not guarantee the accuracy, completeness, or timeliness of any information provided. Past
                        performance is not indicative of future results. The protocol may change at any time without
                        prior notice.
                      </p>
                      <p>
                        Please consult with a qualified financial advisor before making investment decisions. Use of
                        this website and its features is at your own discretion and responsibility.
                      </p>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
