"""Public demo flows. Start the API (:8000) and Vite (:3000) before running.

Set E2E_APP to a different frontend origin. No accounts or persistent writes.
"""
import os
import re
import urllib.error
import urllib.request

import pytest
from playwright.sync_api import expect, sync_playwright

APP = os.environ.get('E2E_APP', 'http://localhost:3000')
LABELS = {
    'fr': {'lang': 'Français', 'start': 'Analyser mon champ', 'optimise': 'Optimisation',
           'next': 'Continuer', 'run': 'Voir mon plan', 'results': 'Nos résultats pour votre champ',
           'role': 'Explorer en tant que'},
    'en': {'lang': 'English', 'start': 'Analyse my field', 'optimise': 'Optimisation',
           'next': 'Continue', 'run': 'Show my plan', 'results': 'Our results for your field',
           'role': 'Explore as'},
    'ar': {'lang': 'العربية', 'start': 'حلّل فدّاني', 'optimise': 'الخطة',
           'next': 'زيد', 'run': 'وريني الخطة ديالي', 'results': 'النتائج ديال فدّانك',
           'role': 'شوف العرض بصفة'},
}


@pytest.fixture(scope='module', autouse=True)
def require_app():
    try:
        urllib.request.urlopen(APP + '/', timeout=10)
    except (urllib.error.URLError, OSError) as exc:
        pytest.skip(f'frontend not reachable at {APP}: {exc}')


@pytest.fixture(scope='module')
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        yield b
        b.close()


@pytest.fixture
def page(browser):
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900})
    pg = ctx.new_page()
    pg.goto(APP + '/')
    yield pg
    ctx.close()


def switch_language(page, lang):
    page.get_by_role('button', name=LABELS[lang]['lang'], exact=True).first.click()
    expect(page.locator('html')).to_have_attribute('lang', lang)


def enter_demo(page, lang='en'):
    switch_language(page, lang)
    page.get_by_role('button', name=LABELS[lang]['start'], exact=True).first.click()
    expect(page.locator('.dash')).to_be_visible()
    expect(page.locator('input[type=password]')).to_have_count(0)


def run_plan(page, lang='en'):
    labels = LABELS[lang]
    page.get_by_role('tab', name=labels['optimise'], exact=True).click()
    for _ in range(3):
        page.get_by_role('button', name=labels['next'], exact=True).click()
    page.get_by_role('button', name=labels['run'], exact=True).click()
    expect(page.get_by_role('heading', name=labels['results'], exact=True)).to_be_visible(timeout=60000)


@pytest.mark.parametrize('lang', ['fr', 'en', 'ar'])
def test_demo_plan_without_login(page, lang):
    errors, paths = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: paths.append(req.url))
    enter_demo(page, lang)
    run_plan(page, lang)
    expect(page.locator('.act-step').first).to_be_visible()
    assert not errors
    assert not any(re.search(r'/api/(token|register|farms|fields|results|tts)', path) for path in paths)
    assert page.evaluate("localStorage.getItem('auth')") is None
    if lang == 'ar':
        expect(page.locator('html')).to_have_attribute('dir', 'rtl')


def test_role_switch_changes_results_presentation(page):
    enter_demo(page)
    run_plan(page)
    expect(page.get_by_role('tab', name='My plan', exact=True)).to_have_attribute('aria-selected', 'true')
    page.get_by_role('combobox', name='Explore as', exact=True).select_option('advisor')
    expect(page.get_by_role('tab', name='Details (for advisors)', exact=True)).to_have_attribute('aria-selected', 'true')
    expect(page.locator('.hero .big-score')).to_be_visible()
    page.get_by_role('combobox', name='Explore as', exact=True).select_option('farmer')
    expect(page.get_by_role('tab', name='My plan', exact=True)).to_have_attribute('aria-selected', 'true')
    expect(page.locator('.act-step').first).to_be_visible()


def test_role_can_be_selected_on_landing(page):
    switch_language(page, 'en')
    page.get_by_role('combobox', name='Explore as', exact=True).select_option('advisor')
    page.get_by_role('button', name='Analyse my field', exact=True).first.click()
    expect(page.get_by_role('combobox', name='Explore as', exact=True)).to_have_value('advisor')
    run_plan(page)
    expect(page.get_by_role('tab', name='Details (for advisors)', exact=True)).to_have_attribute('aria-selected', 'true')


@pytest.mark.parametrize('lang', ['en', 'ar'])
def test_mobile_header_and_rtl_fit_viewport(page, lang):
    page.set_viewport_size({'width': 375, 'height': 812})
    enter_demo(page, lang)
    expect(page.get_by_role('combobox', name=LABELS[lang]['role'], exact=True)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    run_plan(page, lang)
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')


def test_field_answers_are_independent_and_reset(page):
    enter_demo(page)
    page.get_by_role('tab', name='Optimisation', exact=True).click()
    card = page.locator('.opt-card')
    card.get_by_role('radio', name='Lentil', exact=True).click()
    page.get_by_role('radio', name='Field 2 · 3 ha', exact=True).click()
    expect(card.get_by_role('radio', name='Barley', exact=True)).to_have_attribute('aria-checked', 'true')
    page.get_by_role('radio', name='Field 1 · 2 ha', exact=True).click()
    expect(card.get_by_role('radio', name='Lentil', exact=True)).to_have_attribute('aria-checked', 'true')
    page.get_by_role('button', name='Reset demo', exact=True).click()
    page.get_by_role('tab', name='Optimisation', exact=True).click()
    expect(card.get_by_role('radio', name='Wheat', exact=True)).to_have_attribute('aria-checked', 'true')
    page.reload()
    page.get_by_role('button', name='Analyse my field', exact=True).first.click()
    page.get_by_role('tab', name='Optimisation', exact=True).click()
    expect(card.get_by_role('radio', name='Wheat', exact=True)).to_have_attribute('aria-checked', 'true')


def test_custom_farm_is_memory_only(browser):
    ctx = browser.new_context(
        viewport={'width': 390, 'height': 844},
        geolocation={'latitude': 33.96, 'longitude': -5.27, 'accuracy': 20},
        permissions=['geolocation'],
    )
    page = ctx.new_page()
    page.goto(APP + '/')
    enter_demo(page)
    page.get_by_role('button', name='Try a different farm', exact=True).click()
    page.get_by_label('Farm name', exact=True).fill('Illustrative custom farm')
    page.get_by_role('button', name='Continue', exact=True).click()
    page.get_by_label(re.compile('Field 1: size')).fill('2.5')
    page.get_by_role('button', name='Continue', exact=True).click()
    page.get_by_role('radio', name=re.compile(r'Red soil \(Hamri\)')).click()
    page.get_by_role('button', name='Continue', exact=True).click()
    page.get_by_role('button', name='Explore this farm', exact=True).click()
    expect(page.get_by_role('alert')).to_contain_text('Tap the map')
    page.get_by_role('button', name='Use my location', exact=True).click()
    expect(page.get_by_text('Position found', exact=False)).to_be_visible()
    page.get_by_role('button', name='Explore this farm', exact=True).click()
    expect(page.get_by_role('heading', name='Illustrative custom farm', exact=True)).to_be_visible()
    page.reload()
    page.get_by_role('button', name='Analyse my field', exact=True).first.click()
    expect(page.get_by_role('heading', name='Demo farm · Saïss', exact=True)).to_be_visible()
    ctx.close()


def test_multi_parcel_optimiser(page):
    enter_demo(page)
    page.get_by_role('tab', name='Optimisation', exact=True).click()
    page.get_by_role('button', name='Plan all my fields together (advanced)', exact=True).click()
    page.get_by_label('Area (hectares)', exact=True).first.fill('3')
    page.get_by_role('button', name='Balanced', exact=True).click()
    page.get_by_role('button', name='Optimise', exact=True).click()
    expect(page.get_by_role('img', name='Income and water: the possible plans', exact=True)).to_be_visible(timeout=90000)


def test_settings_and_custom_setup_back(page):
    enter_demo(page)
    page.get_by_role('button', name='Open settings', exact=True).click()
    dialog = page.get_by_role('dialog', name='Settings', exact=True)
    dark = dialog.get_by_role('switch', name='Dark mode', exact=True)
    before = dark.get_attribute('aria-checked')
    dark.click()
    expect(dark).not_to_have_attribute('aria-checked', before)
    dialog.get_by_role('button', name='Close', exact=True).click()
    page.get_by_role('button', name='Try a different farm', exact=True).click()
    page.get_by_role('button', name='Back', exact=True).first.click()
    expect(page.locator('.dash')).to_be_visible()
