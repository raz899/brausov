function getCookie(name) {
    const matches = document.cookie.match(new RegExp(
        `(?:^|; )${name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1')}=([^;]*)`
    ));
    return matches ? decodeURIComponent(matches[1]) : undefined;
}

const cookieName = '_confAgree';

if (!getCookie(cookieName)) {
    document.body.insertAdjacentHTML('beforeend', `
        <div class="cookies-alert">
            <div>
                На нашем сайте используются cookie-файлы и сервис веб-аналитики «Яндекс.Метрика». Используя сайт, Вы соглашаетесь <a href="/docs/cookies07072026.docx" target="_blank">на обработку персональных данных при помощи cookie-файлов</a>. Подробнее об обработке персональных данных Вы можете узнать в <a href="/docs/conf-07072026.docx" target="_blank">Политике конфиденциальности</a>.
            </div>
            <button class="btn btn-tochki-secondary js-cookies-agree">Хорошо</button>
        </div> 
    `);
    
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + 1);
    
    document.querySelector('.js-cookies-agree').onclick = function(e) {
        document.cookie = `${cookieName}=1; expires=${expiryDate.toGMTString()}; path=/; domain=.partner.k1.ru;`;
        e.target.parentNode.remove();
    };
}