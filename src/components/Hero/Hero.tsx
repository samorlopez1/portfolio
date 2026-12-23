'use client';

import './Hero.css';
import { useRef, memo, useEffect } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/dist/SplitText';

gsap.registerPlugin(SplitText);




const HEADING_LINES = [
    'Thrives in fast paced environments,',
    'interested in AI, motion, and creative tools,',
    'passionate for all things design.',
];
const SUBTITLE = 'PRODUCT DESIGNER | PREV. MERCURY, TIKTOK';

function HeroComponent() {
    const heroRef = useRef<HTMLElement>(null);
    const headingRef = useRef<HTMLDivElement>(null);
    const subtitleRef = useRef<HTMLParagraphElement>(null);
    const nameRef = useRef<HTMLParagraphElement>(null);
    const glowRef = useRef<HTMLDivElement>(null);


    // Animate hero text with gsap
    useEffect(() => {
        // Respect user's motion preferences
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) return;

        const introDelay = document.body.classList.contains('intro-playing') ? 5 : 0;
        const tl = gsap.timeline({ delay: introDelay });

        // Split text animations
        const headingElements = headingRef.current?.querySelectorAll('p');
        const headingSplits = headingElements ? Array.from(headingElements).map((el) => new SplitText(el, { type: 'lines, words', mask: 'lines' })) : [];
        const subtitleSplit = new SplitText(subtitleRef.current!, { type: 'lines, words', mask: 'lines' });
        const nameSplit = new SplitText(nameRef.current!, { type: 'chars, lines' });

        // Animate heading words after name
        headingSplits.forEach((split) => {
            tl.from(split.words, {
                opacity: 0,
                yPercent: 30,
                autoAlpha: 0,
                stagger: 0.05,
                duration: 1.8,
                ease: 'power2.out',
            }, 0.2);
        });


        // Animate subtitle words after heading
        tl.from(subtitleSplit.words, {
            opacity: 0,
            yPercent: 30,
            autoAlpha: 0,
            stagger: 0.025,
            duration: 1.2,
            ease: 'power2.out',
        }, .4);


        // Animate name characters first
        tl.from(nameSplit.chars, {
            opacity: 0,
            yPercent: 30,
            autoAlpha: 0,
            stagger: 0.025,
            duration: 0.8,
            ease: 'power2.out',
            force3D: true,
        }, 0.7);

        // Fade the glow layer in alongside the heading
        tl.from(glowRef.current, {
            opacity: 0,
            duration: 1.8,
            ease: 'power2.out',
        }, 0.2);

        return () => {
            headingSplits.forEach((split) => split.revert());
            subtitleSplit.revert();
            nameSplit.revert();
        };
    }, []);

    // Fade out + shift hero up 40px as the case-studies section scrolls up to cover it.
    useEffect(() => {
        const hero = heroRef.current;
        if (!hero) return;

        let rafId = 0;

        const update = () => {
            rafId = 0;
            if (window.innerWidth < 768) {
                hero.style.opacity = '1';
                hero.style.transform = '';
                return;
            }
            const fadeDistance = window.innerHeight;
            const linear = Math.min(Math.max(window.scrollY / fadeDistance, 0), 1);
            const progress = linear * linear; // ease-in curve
            const opacity = 1 - progress;
            const translateY = -progress * 40;
            const scale = 1 - progress * 0.03;
            hero.style.opacity = String(opacity);
            hero.style.transform = `translateY(${translateY}px) scale(${scale})`;
            hero.style.transformOrigin = 'center center';
        };

        const onScroll = () => {
            if (rafId) return;
            rafId = requestAnimationFrame(update);
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);

    return (
        <section className="hero" id="home" ref={heroRef}>
            <div className="hero-header">
                {/* Unsplit copy of the text that only draws the white glow, layered beneath the animated text */}
                <div className="hero-header-glow" ref={glowRef} aria-hidden="true">
                    <div className="hero-heading">
                        {HEADING_LINES.map((line) => <p key={line}>{line}</p>)}
                    </div>
                    <p className="hero-subtitle">{SUBTITLE}</p>
                </div>
                <div className="hero-heading" ref={headingRef}>
                    {HEADING_LINES.map((line) => <p key={line}>{line}</p>)}
                </div>
                <p className="hero-subtitle" ref={subtitleRef}>
                    {SUBTITLE}
                </p>
            </div>
            <div className="hero-name-wrapper">
                <p className="hero-name" ref={nameRef}>
                    Samuel Orendain Lopez
                </p>
            </div>
        </section>
    );
}

export const Hero = memo(HeroComponent);
