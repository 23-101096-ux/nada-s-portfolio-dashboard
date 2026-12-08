# Nada Dashboard

The admin panel of the portfolio. Create, read, edit and delete everything on the website:
projects, categories, tools, gallery, FAQ, privacy & policy, and the messages from the contact form.

It uses the same Supabase project as the portfolio. Only the admin user (app_metadata.role = "admin") can sign in.

## Run it

```bash
npm install
cp .env.example .env     # the keys are already inside; REACT_APP_SITE_URL is optional
npm start                # http://localhost:3000
```

`REACT_APP_SITE_URL` = your live website (e.g. https://yoursite.com). It lets the dashboard show pictures that the
website stores as paths like `/projects/x.jpg`.

## Folders (same shape as the portfolio)

```
public/                       index.html
src/
  index.js                    starts the app
  Routing.jsx                 every page (one <Route> each)
  supabaseClient.js           the Supabase connection
  assets/logo.svg
  pages/                      one small file per page
  components/
    Shared/                   menu, table, forms, modal, toast, login guard, CrudPage, styles
    LoginSections/ OverviewSections/ ProjectsSections/ CategoriesSections/
    ToolsSections/ GallerySections/ FaqSections/ PrivacySections/ MessagesSections/
```

Add a page: make `pages/MyPage.js`, add a `<Route>` in `Routing.jsx` and a line in `NAV` inside `components/Shared/Layout.jsx`.

## Git: one commit per page

`bash commit-pages.sh` makes a separate commit for the setup and for every page.
