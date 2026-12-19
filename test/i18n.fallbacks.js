const { I18n } = require('..')
require('should')

describe('Fallbacks', () => {
  let i18n = new I18n()
  const req = {
    request: 'GET /test',
    __: i18n.__,
    __n: i18n.__n,
    locale: {},
    headers: {}
  }

  describe('Fallback to language', () => {
    beforeEach(() => {
      i18n.configure({
        locales: ['en', 'de', 'fr'],
        defaultLocale: 'en',
        fallbacks: { foo: 'de', 'de-AT': 'de', 'fr-*': 'fr' },
        directory: './locales',
        register: req
      })

      req.headers = {}
      delete req.languages
      delete req.language
      delete req.locale
      delete req.region
      delete req.regions
    })

    it('should fall back to "de" for language "foo"', () => {
      req.headers['accept-language'] = 'foo'
      i18n.init(req)
      i18n.getLocale(req).should.equal('de')
    })
    it('should fall back to "de" for language "foo-BAR"', () => {
      req.headers['accept-language'] = 'foo-BAR'
      i18n.init(req)
      i18n.getLocale(req).should.equal('de')
    })
    it('should fall back to "de" for locale "de-AT"', () => {
      req.headers['accept-language'] = 'de-AT'
      i18n.init(req)
      i18n.getLocale(req).should.equal('de')
    })
    it('should fall back to "fr" for locale "fr-CA"', () => {
      req.headers['accept-language'] = 'fr-CA'
      i18n.init(req)
      i18n.getLocale(req).should.equal('fr')
    })
    it('should fall back to "de" for second-order locale "de-AT"', () => {
      req.headers['accept-language'] = 'de-DK,de-AT'
      i18n.init(req)
      i18n.getLocale(req).should.equal('de')
    })
    it('should fall back to "fr" for second-order locale "fr-CA"', () => {
      req.headers['accept-language'] = 'de-DK,fr-CA,de-AT'
      i18n.init(req)
      i18n.getLocale(req).should.equal('fr')
    })
    it('should use default "en" for valid locale request (ignoring fallbacks)', () => {
      req.headers['accept-language'] = 'en-US,en,de-DK,de-AT'
      i18n.init(req)
      i18n.getLocale(req).should.equal('en')
    })
  })

  describe('Fallback to parent language with weighted Accept-Language header', () => {
    beforeEach(() => {
      i18n.configure({
        locales: ['en-US', 'tr-TR'],
        defaultLocale: 'en-US',
        fallbacks: { en: 'en-US', tr: 'tr-TR' },
        directory: './locales',
        register: req
      })

      req.headers = {}
      delete req.languages
      delete req.language
      delete req.locale
      delete req.region
      delete req.regions
    })
    it('should use "tr-TR" from fallback for "tr" instead of "en-US" parent of "en-CA"', () => {
      req.headers['accept-language'] = 'en-CA,tr;q=0.3'
      i18n.init(req)
      i18n.getLocale(req).should.equal('tr-TR')
    })
    it('should use "en-US" from fallback for "en" parent language with "en" in Accept-Language', () => {
      req.headers['accept-language'] = 'en-CA,en;q=0.7,tr;q=0.3'
      i18n.init(req)
      i18n.getLocale(req).should.equal('en-US')
    })
    it('should use "tr-TR" from fallback for "tr"', () => {
      req.headers['accept-language'] = 'fr-FR,fr;q=0.7,tr;q=0.3'
      i18n.init(req)
      i18n.getLocale(req).should.equal('tr-TR')
    })
  })

  describe('Fallback to locale', () => {
    beforeEach(() => {
      i18n = new I18n({
        locales: ['en-US', 'de-DE', 'fr-CA'],
        defaultLocale: 'en-US',
        fallbacks: { de: 'de-DE', 'fr*': 'fr-CA' },
        directory: './locales',
        register: req
      })
      req.headers = {}
      delete req.languages
      delete req.language
      delete req.locale
      delete req.region
      delete req.regions
    })

    it('should fall back to "de-DE" for language "de-AT"', () => {
      req.headers['accept-language'] = 'de-AT'
      i18n.init(req)
      i18n.getLocale(req).should.equal('de-DE')
    })
    it('should fall back to "de-DE" for language "de"', () => {
      req.headers['accept-language'] = 'de'
      i18n.init(req)
      i18n.getLocale(req).should.equal('de-DE')
    })
    it('should fall back to "fr-CA" for language "fr"', () => {
      req.headers['accept-language'] = 'fr'
      i18n.init(req)
      i18n.getLocale(req).should.equal('fr-CA')
    })
  })

  describe('Keep valid locale', () => {
    beforeEach(() => {
      i18n = new I18n({
        locales: ['de-AT', 'de-DE'],
        defaultLocale: 'en-DE',
        fallbacks: { de: 'de-DE' },
        directory: './locales',
        register: global
      })
      req.headers = {}
      delete req.languages
      delete req.language
      delete req.locale
      delete req.region
      delete req.regions
    })

    it('should fall back to "de-DE" for language "de-SK"', () => {
      req.headers['accept-language'] = 'de-SK'
      i18n.init(req)
      i18n.getLocale(req).should.equal('de-DE')
    })
    it('should NOT fall back to "de-DE" for language "de-AT"', () => {
      req.headers['accept-language'] = 'de-AT'
      i18n.init(req)
      i18n.getLocale(req).should.equal('de-AT')
    })
  })

  describe('Fallback for language-script-region tags', () => {
    const guess = (locales, fallbacks, acceptLanguage) => {
      const staticCatalog = {}
      locales.forEach((locale) => {
        staticCatalog[locale] = {}
      })
      const i18n = new I18n({
        staticCatalog,
        defaultLocale: 'en',
        fallbacks,
        updateFiles: false
      })
      const request = { headers: { 'accept-language': acceptLanguage } }
      i18n.init(request)
      return i18n.getLocale(request)
    }

    it('should prefer the language-script parent over the base language', () => {
      guess(['en', 'zh', 'zh-Hant'], {}, 'zh-Hant-TW').should.equal('zh-Hant')
    })
    it('should use the language-script parent when the base language is not configured', () => {
      guess(['en', 'zh-Hant'], {}, 'zh-Hant-TW').should.equal('zh-Hant')
      guess(['en', 'sr-Latn'], {}, 'sr-Latn-BA').should.equal('sr-Latn')
    })
    it('should fall back to the base language when no script parent is configured', () => {
      guess(['en', 'zh'], {}, 'zh-Hant-TW').should.equal('zh')
    })
    it('should use the default locale when neither the tag nor a parent is configured', () => {
      guess(['en'], {}, 'zh-Hant-TW').should.equal('en')
    })
    it('should prefer an exact match of the full tag', () => {
      guess(
        ['en', 'zh', 'zh-Hant', 'zh-Hant-TW'],
        {},
        'zh-Hant-TW'
      ).should.equal('zh-Hant-TW')
    })
    it('should use a fallback configured for the full tag', () => {
      guess(
        ['en', 'zh', 'zh-Hant', 'zh-TW'],
        { 'zh-Hant-TW': 'zh-TW' },
        'zh-Hant-TW'
      ).should.equal('zh-TW')
    })
    it('should use a fallback configured for the language-script parent', () => {
      const locales = ['en', 'zh-TW']
      const fallbacks = { 'zh-Hant': 'zh-TW' }
      guess(locales, fallbacks, 'zh-Hant-HK').should.equal('zh-TW')
      guess(locales, fallbacks, 'zh-Hant-TW').should.equal('zh-TW')
    })
    it('should prefer a fallback configured for a parent over the parent itself', () => {
      guess(
        ['en', 'zh', 'zh-Hant', 'zh-TW'],
        { 'zh-Hant': 'zh-TW' },
        'zh-Hant-HK'
      ).should.equal('zh-TW')
    })
    it('should use the parent itself when its fallback is not configured', () => {
      guess(
        ['en', 'zh', 'zh-Hant'],
        { 'zh-Hant': 'zh-TW' },
        'zh-Hant-HK'
      ).should.equal('zh-Hant')
    })
    it('should prefer the closest parent over a fallback configured for a farther parent', () => {
      guess(
        ['en', 'zh-Hant', 'zh-CN'],
        { zh: 'zh-CN' },
        'zh-Hant-TW'
      ).should.equal('zh-Hant')
      guess(
        ['en', 'zh-Hant', 'zh-CN'],
        { zh: 'zh-Hans-CN', 'zh-Hans': 'zh-CN' },
        'zh-Hant-TW'
      ).should.equal('zh-Hant')
    })
    it('should prefer an exact match of a lower ranked tag over the parent of a higher ranked one', () => {
      guess(['en', 'zh', 'zh-Hant'], {}, 'zh-Hant-TW,zh;q=0.5').should.equal(
        'zh'
      )
    })
    it('should prefer the parent of a higher ranked tag over the closer parent of a lower ranked one', () => {
      guess(['de', 'en', 'zh-Hant'], {}, 'en-US,zh-Hant-TW;q=0.1').should.equal(
        'en'
      )
      guess(
        ['en', 'de-AT', 'zh-Hant'],
        { de: 'de-AT' },
        'de-CH,zh-Hant-TW;q=0.1'
      ).should.equal('de-AT')
    })
    it('should rank parents by the order of the header', () => {
      const locales = ['en', 'de', 'zh']
      guess(locales, {}, 'de-CH,zh-Hant-TW;q=0.1').should.equal('de')
      guess(locales, {}, 'zh-Hant-TW,de-CH;q=0.1').should.equal('zh')
    })
    it('should stop on circular fallbacks', () => {
      guess(['en'], { a: 'b', b: 'c', c: 'a' }, 'a').should.equal('en')
    })
    it('should set the region of a language-script-region tag', () => {
      const i18n = new I18n({
        staticCatalog: { en: {}, 'zh-Hant': {} },
        defaultLocale: 'en',
        updateFiles: false
      })
      const request = { headers: { 'accept-language': 'zh-Hant-TW' } }
      i18n.init(request)
      request.region.should.equal('tw')
    })
  })
})
