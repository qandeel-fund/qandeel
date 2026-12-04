document.addEventListener('DOMContentLoaded', function() {

    const suggestionForm = document.getElementById('suggestionForm');

    if (suggestionForm) {

        suggestionForm.addEventListener('submit', function(e) {

            e.preventDefault();

            const nameInput = document.getElementById('name').value;
            const suggestionInput = document.getElementById('suggestion').value;
            const messageStatus = document.getElementById('messageStatus');

            messageStatus.textContent = "جاري إرسال اقتراحك المتميز .. ✨";
            messageStatus.style.color = "#333";
            messageStatus.style.display = "block";

            fetch('http://127.0.0.1:8000/submit-suggestion', {

                method: 'POST',
                mode: 'cors',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    name: nameInput,
                    suggestion: suggestionInput
                })

            })

            .then(response => {

                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }

                return response.json();

            })

            .then(data => {

                if (data.status === 'success') {

                    messageStatus.textContent = "تم إرسال اقتراحك بنجاح! شكراً لكِ. 📥";
                    messageStatus.style.color = "#2A5647";
                    suggestionForm.reset();

                } else {

                    messageStatus.textContent = "عذراً، حدثت مشكلة أثناء الإرسال. ❌";
                    messageStatus.style.color = "red";

                }

            })

            .catch(error => {

                console.error('Error:', error);

                messageStatus.textContent = "لم يتم الاتصال بالسيرفر. تأكدي أن ملف البايثون يعمل! 🔌";

                messageStatus.style.color = "red";

            });

        });

    }

});


// ==========================================
// الحركات التفاعلية لموقع قنديل
// Qandeel Micro-interactions
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );


    // ======================================
    // تشغيل الحركة عند الوصول للعنصر
    // ======================================

    const onceVisible = (el, action) => {

        if (!el) return;

        if (
            reduced.matches ||
            !('IntersectionObserver' in window)
        ) {

            action();
            return;

        }

        const observer = new IntersectionObserver(entries => {

            if (entries.some(entry => entry.isIntersecting)) {

                observer.disconnect();
                action();

            }

        }, {
            threshold: 0.15
        });

        observer.observe(el);

    };


    // ======================================
    // دالة تحريك الأرقام من الصفر
    // ======================================

    const count = (el, target, duration = 1100) => {

        if (!el || !Number.isFinite(target)) return;

        const decimals =
            (String(target).split('.')[1] || '').length;

        const render = value => {

            el.textContent = value.toFixed(decimals);

        };

        if (reduced.matches) {

            render(target);
            return;

        }

        render(0);

        const start = performance.now();

        const tick = now => {

            const t = Math.min(
                (now - start) / duration, 1
            );

            render(
                t === 1
                    ? target
                    : target * (1 - Math.pow(1 - t, 3))
            );

            if (t < 1) {

                requestAnimationFrame(tick);

            }

        };

        requestAnimationFrame(tick);

    };


    // ======================================
    // حركة إحصائيات قنديل في أرقام
    // ======================================

    document.querySelectorAll(
        '#stats .counter[data-target]'
    ).forEach(el => {

        const target = Number(el.dataset.target);

        if (!Number.isFinite(target)) return;

        onceVisible(el, () => {

            count(el, target);

        });

    });


    // ======================================
    // حركة أرقام حصالة قنديل
    // ======================================

    const current =
        document.getElementById('current-amount');

    const goal =
        document.getElementById('goal-amount');

    const remaining =
        document.getElementById('remaining-amount');

    const fill =
        document.getElementById('progress-fill');


    if (current && goal && remaining && fill) {

        const a = Number(current.textContent);
        const b = Number(goal.textContent);

        if (
            Number.isFinite(a) &&
            Number.isFinite(b) &&
            b > 0
        ) {

            const percent = Math.max(
                0,
                Math.min(100, a / b * 100)
            );

            onceVisible(
                document.querySelector('.progress-container-box'),
                () => {

                    // تحريك المبلغ الحالي
                    count(current, a);

                    // تحريك مبلغ الهدف
                    count(goal, b);

                    // تحريك المبلغ المتبقي
                    count(remaining, Math.max(0, b - a));


                    // حركة شريط التقدم
                    if (reduced.matches) {

                        fill.style.width = percent + '%';
                        return;

                    }

                    fill.style.transition = 'none';
                    fill.style.width = '0%';

                    requestAnimationFrame(() => {

                        requestAnimationFrame(() => {

                            fill.style.transition =
                                'width 1.1s cubic-bezier(.2,.7,.3,1)';

                            fill.style.width = percent + '%';

                        });

                    });

                }
            );

        }

    }


    // ======================================
    // ظهور العناوين تدريجياً أثناء السكرول
    // ======================================

    if (
        !reduced.matches &&
        'IntersectionObserver' in window
    ) {

        document.querySelectorAll(
            '.goals-header-row, ' +
            '.reviews-section .section-title, ' +
            '#stats .section-title'
        ).forEach(el => {

            el.classList.add('q-reveal');

            onceVisible(el, () => {

                el.classList.add('q-visible');

            });

        });

    }

});
