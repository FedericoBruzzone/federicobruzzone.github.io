// index.html

const { contactIcons } = require('../layout');
const { pageButton, renderListItem, renderGroupCard } = require('../cards');
const { llvmCommunityCard } = require('./opensource');

const VISIBLE = 5;

function slashDate(d) {
    return d.replace(/-/g, '/');
}

function fromPages(pages) {
    return pages.filter((p) => p.showOnIndex).map((p) => ({
        titleHtml: (p.titlePrefix ? p.titlePrefix + ' ' : '') + p.title,
        url: p.url,
        date: slashDate(p.date),
    }));
}

function fromPapers(items) {
    return items.map((it) => ({ title: it.title, url: it.url, desc: (it.venue || '').replace(/<[^>]+>/g, ''), date: it.date }));
}

function fromTalks(items) {
    return items.map((it) => ({ title: it.title, url: it.url, desc: it.desc.replace(/\.$/, ''), date: it.date }));
}

function cards({ research, posts, proposals }) {
    const preprints =
        '    <hr style="width: 100%; border: 0; border-top: 1px solid rgba(128, 128, 128, 0.35); margin: 0.6rem 0;">\n' +
        '    <div class="post-title">Preprints</div>\n' +
        '    <ul class="oss-list">\n' +
        fromPapers(research.preprints).map(renderListItem).join('') +
        '    </ul>\n';
    return [
        { title: 'Latest Posts', href: '/post.html', page: 'Posts', theme: 'teaching-theme', items: fromPages(posts) },
        { title: 'Scientific Publications', href: '/research.html#scientific-publications', page: 'Research', theme: 'pub-post-theme', items: fromPapers(research.publications), outro: preprints, visible: Infinity },
        { title: 'Presentations', href: '/research.html#presentations', page: 'Research', theme: 'dissemination-theme', items: fromTalks(research.disseminationActivities) },
        { title: 'Project Proposals', href: '/proposals.html', page: 'Proposals', theme: 'education-theme', items: fromPages(proposals) },
    ].map((c) => renderGroupCard(
        c.title + ' ' + pageButton(c.href, 'More on the ' + c.page + ' page'),
        c.items, '', c.visible || VISIBLE, c.outro, c.theme)
    ).join('');
}

// <!-- Welcome to my website. -->
// <!-- Old version:
//                I'm Federico Bruzzone.
//                Presently a PhD Candidate in Computer Science at the <a href="https://www.unimi.it/en">University of Milan</a>.
//                I have a strong passion for (AI) <b>Compilers</b> and <b>Programming Languages</b>.
//                I'm an active contributor to the <b>MLIR</b>, <b>LLVM</b>, and <b>IREE</b> ecosystems, with a strong interest in Rust.
//                Outside of Computer Science, I'm a Sound Engineer and Music Composer.
//                You can also check my <a href="https://github.com/FedericoBruzzone">GitHub</a>,
//                the <a href="/post.html">Posts</a> section,
//                my <a href="/opensource.html">Open Source</a> contributions, and
//                the <a href="/research.html">Research</a> page. Free to download my <a href="/cv.pdf">CV</a>.
// -->
//
// <!-- Old version 2:
//                <img width=16px height=16px src="/icons/spark.svg"/>
//                Hi folks, <b>Fede</b> here!
//                I'm a CS PhD Candidate <!-- at the ADAPT Lab (<a href="https://www.unimi.it/en">Università degli Studi di Milano</a>), under the supervision of Prof. <a href="https://cazzola.di.unimi.it/">W. Cazzola</a>. -->
//                with a passion for (AI) <b>Compilers</b> and <b>Programming Languages</b>.
//                I'm active in the <b>LLVM</b> community as a co-maintainer of the <b>MLIR</b> <i>Vector</i> dialect, and I'm a fan of IREE and Rust, too.
//                Sound engineer and music composer on the side.
//                Feel free to check out my <a href="https://github.com/FedericoBruzzone">GitHub profile</a>,
//                the <a href="/post.html">Posts</a>,
//                the <a href="/research.html">Research</a> page, and the <a href="/proposals.html">Project Proposals</a>, or grab my <a href="/cv.pdf">CV</a>.
//                <a href="#contact-info" onclick="document.getElementById('contact-info').toggleAttribute('hidden'); return false;">Press me for contact info</a>.
// -->

function indexPage(ctx) {
    return {
        path: 'index.html',
        title: 'Federico Bruzzone',
        main: `        <h1 style="text-align: center;">

        </h1>

        <div class="about-card">
                <div class="about-side">
                    <img src="/images/me.jpg" alt="Federico Bruzzone" class="profile-photo">
                    <a href="#contact-info" class="link-badge badge-gray" onclick="document.getElementById('contact-info').toggleAttribute('hidden'); return false;">Contact info</a>
                </div>
                <div class="about-intro">
                    <p>
                        Hi folks, <b>Fede</b> here!
                        I'm a CS <b>PhD Candidate</b> working at the intersection of <b>compilers</b>, <b>HPC</b>, and <b>computer architecture</b>.
                        I'm an <b>LLVM</b> contributor and co-maintainer of the <b>MLIR Vector dialect</b>.
                        These days I work on <b>AI acceleration</b> through compiler optimizations, vectorization, and high-performance kernels for AArch64.
                        I'm also into AI/ML compilers and programming languages like Rust.
                        Orthogonally, I'm a sound engineer and music composer.
                        Check out my <a href="https://github.com/FedericoBruzzone">GitHub</a>, <a href="/research.html">Research</a>, and <a href="/post.html">Posts</a>, or grab my <a href="/cv.pdf">CV</a>.
                    </p>
                </div>

            <div id="social-links"><div class="footer-contacts" style="margin-top:0; margin-bottom:0;">
${contactIcons()}
            </div></div>

            <div id="contact-info" hidden>
            <div class="contacts-grid">
                <div class="contacts-card">
                    <table>
                        <tr>
                            <td colspan="2"><small>Resident in Magenta (MI), 20013, IT· b. 7th of March 2000</small></td>
                        </tr>
                        <tr>
                            <td align="right"><small>GitHub:</small></td>
                            <td><a href="https://github.com/FedericoBruzzone">github.com/FedericoBruzzone</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>LLVM Discourse:</small></td>
                            <td><a href="https://discourse.llvm.org/u/federicobruzzone/summary">@federicobruzzone</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>Scholar:</small></td>
                            <td><a href="https://scholar.google.com/citations?user=FedericoBruzzone">Federico Bruzzone</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>Email:</small></td>
                            <td><a href="mailto:federico.bruzzone.i@gmail.com">federico.bruzzone.i@gmail.com</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>Email:</small></td>
                            <td><a href="mailto:federico.bruzzone@unimi.it">federico.bruzzone@unimi.it</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>Phone:</small></td>
                            <td><a href="tel:+393917369214">+39 391 7369214</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>Twitter:</small></td>
                            <td><a href="https://x.com/fedebruzzone7">@fedebruzzone7</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>LinkedIn:</small></td>
                            <td><a href="https://www.linkedin.com/in/federico-bruzzone/">in/federico-bruzzone</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>Reddit:</small></td>
                            <td><a href="https://www.reddit.com/user/FedericoBruzzone/">u/FedericoBruzzone</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>Telegram:</small></td>
                            <td><a href="https://t.me/federicobruzzone">@federicobruzzone</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>Discord:</small></td>
                            <td><a href="https://discord.com/users/643466108891824142">federicobruzzone_</a></td>
                        </tr>
                        <tr>
                            <td align="right"><small>ORCID:</small></td>
                            <td><a href="https://orcid.org/0009-0004-6086-8810">0009-0004-6086-8810</a></td>
                        </tr>
                    </table>
                </div>
            </div>
            </div>
        </div>

${llvmCommunityCard(ctx.research)}
${cards(ctx)}`,
    };
}

module.exports = { indexPage };
