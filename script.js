// Theme Toggle Functionality
        const themeToggle = document.getElementById('themeToggle');
        const body = document.body;
        
        themeToggle.addEventListener('click', () => {
            const currentTheme = body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            body.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
        
        // Load saved theme
        const savedTheme = localStorage.getItem('theme') || 'dark';
        body.setAttribute('data-theme', savedTheme);

        // Loading Screen
        window.addEventListener('load', () => {
            setTimeout(() => {
                document.getElementById('loadingScreen').style.opacity = '0';
                setTimeout(() => {
                    document.getElementById('loadingScreen').style.display = 'none';
                }, 500);
            }, 1500);
        });

        // Custom Cursor
        const cursor = document.getElementById('cursor');
        const cursorFollower = document.getElementById('cursorFollower');
        
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
            
            setTimeout(() => {
                cursorFollower.style.left = e.clientX - 20 + 'px';
                cursorFollower.style.top = e.clientY - 20 + 'px';
            }, 100);
        });
        
        // Cursor hover effects
        document.querySelectorAll('a, button, .project-card').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.style.transform = 'scale(1.5)';
                cursorFollower.style.transform = 'scale(1.5)';
            });
            
            el.addEventListener('mouseleave', () => {
                cursor.style.transform = 'scale(1)';
                cursorFollower.style.transform = 'scale(1)';
            });
        });

        // Scroll Progress
        window.addEventListener('scroll', () => {
            const scrollProgress = document.getElementById('scrollProgress');
            const scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
            scrollProgress.style.width = scrollPercent + '%';
        });

        // Floating Particles
        function createParticles(container) {
            for (let i = 0; i < 20; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.style.left = Math.random() * 100 + '%';
                particle.style.top = Math.random() * 100 + '%';
                particle.style.animationDelay = Math.random() * 6 + 's';
                particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
                container.appendChild(particle);
            }
        }
        
        document.querySelectorAll('.floating-particles').forEach(createParticles);

        // Interactive Code Background
        function createCodeBackground() {
            const codeBg = document.getElementById('codeBg');
            const codeLines = [
                'const developer = new FullStackDeveloper();',
                'function buildAmazingWebsite() { return innovation; }',
                'if (client.satisfied) { project.complete(); }',
                'class WebDeveloper extends CreativeProfessional {',
                'npm install awesome-portfolio --save',
                'git commit -m "Added futuristic animations"',
                'const skills = ["HTML", "CSS", "JS", "PHP", "Python"];',
                'async function deployToProduction() { await magic(); }',
                'ERROR: Awesomeness level too high!',
                'Loading... █████████████ 100%',
                'SUCCESS: Project deployed successfully!',
                'WARNING: This portfolio may cause jaw-dropping',
            ];
            
            function addCodeLine() {
                const line = document.createElement('div');
                line.className = 'code-line';
                line.textContent = codeLines[Math.floor(Math.random() * codeLines.length)];
                line.style.top = Math.random() * 100 + '%';
                line.style.animationDuration = (Math.random() * 10 + 10) + 's';
                line.style.color = `hsl(${Math.random() * 60 + 200}, 70%, 60%)`;
                codeBg.appendChild(line);
                
                setTimeout(() => {
                    line.remove();
                }, 15000);
            }
            
            // Add error popups
            function addErrorPopup() {
                const error = document.createElement('div');
                error.className = 'error-popup';
                error.textContent = 'Error 404: Boring websites not found!';
                error.style.left = Math.random() * 80 + 10 + '%';
                error.style.top = Math.random() * 80 + 10 + '%';
                codeBg.appendChild(error);
                
                setTimeout(() => {
                    error.remove();
                }, 3000);
            }
            
            // Add loading bars
            function addLoadingBar() {
                const loading = document.createElement('div');
                loading.className = 'loading-bar';
                loading.style.left = Math.random() * 70 + 15 + '%';
                loading.style.top = Math.random() * 80 + 10 + '%';
                loading.style.width = Math.random() * 200 + 100 + 'px';
                codeBg.appendChild(loading);
                
                setTimeout(() => {
                    loading.remove();
                }, 4000);
            }
            
            setInterval(addCodeLine, 2000);
            setInterval(addErrorPopup, 8000);
            setInterval(addLoadingBar, 6000);
        }
        
        createCodeBackground();

        // GSAP Animations
        gsap.registerPlugin(ScrollTrigger);

        // Hero Animation
        gsap.timeline()
            .from('.header-container', {
                duration: 1.5,
                y: -100,
                opacity: 0,
                ease: 'bounce.out'
            })
            .from('.hero-content > *:not(.header-container)', {
                duration: 1,
                y: 100,
                opacity: 0,
                stagger: 0.2,
                ease: 'power3.out'
            }, '-=0.5')
            .from('.hero-visual', {
                duration: 1,
                x: 100,
                opacity: 0,
                ease: 'power3.out'
            }, '-=0.5');

        // Stats Counter Animation
        function animateCounter(element) {
            const target = parseInt(element.dataset.count);
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                element.textContent = Math.floor(current);
            }, 16);
        }
        
        ScrollTrigger.create({
            trigger: '.stat-number',
            start: 'top 80%',
            onEnter: () => {
                document.querySelectorAll('.stat-number').forEach(animateCounter);
            }
        });

        // Section Animations
        gsap.utils.toArray('section').forEach(section => {
            gsap.from(section.children, {
                duration: 1,
                y: 50,
                opacity: 0,
                stagger: 0.1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%'
                }
            });
        });

        // Project Cards Hover Effect
        document.querySelectorAll('.project-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                gsap.to(card, { 
                    duration: 0.3, 
                    rotationY: 10, 
                    rotationX: 5, 
                    z: 50,
                    ease: 'power2.out'
                });
            });
            
            card.addEventListener('mouseleave', () => {
                gsap.to(card, { 
                    duration: 0.3, 
                    rotationY: 0, 
                    rotationX: 0, 
                    z: 0,
                    ease: 'power2.out'
                });
            });
        });

        // Skill Orb Animation
        gsap.to('.orb-center', {
            rotation: 360,
            duration: 10,
            repeat: -1,
            ease: 'none'
        });

        // Smooth Scrolling
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    gsap.to(window, {
                        duration: 1,
                        scrollTo: target,
                        ease: 'power2.inOut'
                    });
                }
            });
        });

        // Form Submission
        document.querySelector('form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const button = this.querySelector('button[type="submit"]');
            const originalText = button.textContent;
            
            button.textContent = 'Sending...';
            button.disabled = true;
            
            // Simulate sending
            setTimeout(() => {
                gsap.to(button, {
                    duration: 0.3,
                    scale: 1.1,
                    yoyo: true,
                    repeat: 1,
                    onComplete: () => {
                        alert('Message sent successfully! I\'ll get back to you soon.');
                        this.reset();
                        button.textContent = originalText;
                        button.disabled = false;
                    }
                });
            }, 2000);
        });

        // Floating Action Button
        const fab = document.getElementById('fab');
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                fab.style.opacity = '1';
                fab.style.transform = 'translateY(0)';
            } else {
                fab.style.opacity = '0';
                fab.style.transform = 'translateY(100px)';
            }
        });
        
        fab.addEventListener('click', () => {
            gsap.to(window, {
                duration: 1,
                scrollTo: 0,
                ease: 'power2.inOut'
            });
        });

        // Pricing Card Hover Effects
        document.querySelectorAll('.pricing-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                gsap.to(card, {
                    duration: 0.3,
                    y: -10,
                    boxShadow: '0 25px 50px rgba(99, 102, 241, 0.3)',
                    ease: 'power2.out'
                });
            });
            
            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    duration: 0.3,
                    y: 0,
                    boxShadow: '0 10px 30px rgba(99, 102, 241, 0.1)',
                    ease: 'power2.out'
                });
            });
        });

        // Add continuous animations
        gsap.to('.neon-text', {
            textShadow: '0 0 20px var(--primary), 0 0 30px var(--primary), 0 0 40px var(--primary)',
            duration: 2,
            repeat: -1,
            yoyo: true,
            ease: 'power2.inOut'
        });

        // Initialize all animations
        gsap.set('body', { opacity: 1 });
         gsap.set('.hero-section', { opacity: 0 });
        gsap.to('.hero-section', {
            duration: 1,
            opacity: 1,
            ease: 'power2.inOut',
            scrollTrigger: {
                trigger: '.hero-section',
                start: 'top 80%'
            }
        });
        gsap.from('.hero-section img', {
            duration: 1,
            scale: 0.8,
            opacity: 0,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '.hero-section',
                start: 'top 80%'
            
        }
        });

        (function(){function c(){var b=a.contentDocument||a.contentWindow.document;if(b){var d=b.createElement('script');d.innerHTML="window.__CF$cv$params={r:'972f77c347caed2e',t:'MTc1NTgzNTI3NC4wMDAwMDA='};var a=document.createElement('script');a.nonce='';a.src='/cdn-cgi/challenge-platform/scripts/jsd/main.js';document.getElementsByTagName('head')[0].appendChild(a);";b.getElementsByTagName('head')[0].appendChild(d)}}if(document.body){var a=document.createElement('iframe');a.height=1;a.width=1;a.style.position='absolute';a.style.top=0;a.style.left=0;a.style.border='none';a.style.visibility='hidden';document.body.appendChild(a);if('loading'!==document.readyState)c();else if(window.addEventListener)document.addEventListener('DOMContentLoaded',c);else{var e=document.onreadystatechange||function(){};document.onreadystatechange=function(b){e(b);'loading'!==document.readyState&&(document.onreadystatechange=e,c())}}}})();
