const i18n = require('..')
const should = require('should')
const fs = require('fs')
const os = require('os')
const path = require('path')

const directory = './localesmakeplural'

function getJson(l) {
  return JSON.parse(fs.readFileSync(directory + '/' + l + '.json'))
}

function putJson(l, d) {
  fs.writeFileSync(directory + '/' + l + '.json', JSON.stringify(d, null, '\t'))
}

describe('i18n supports MakePlural', () => {
  let TestScope = {}
  const locales = ['en', 'de', 'fr', 'ru', 'ar', 'de-DE', 'de-AT', 'de-CH']
  const fixture = {
    de: {
      '%s cat': {
        one: '%d Katze',
        other: '%d Katzen'
      }
    },
    'de-DE': {
      '%s cat': {
        one: '%d Katze',
        other: '%d Katzen'
      }
    },
    'de-AT': {
      '%s cat': {
        one: '%d Katze',
        other: '%d Katzen'
      }
    },
    'de-CH': {
      '%s cat': {
        one: '%d Katze',
        other: '%d Katzen'
      }
    },
    en: {
      '%s cat': {
        one: '%d cat',
        other: '%d cats'
      }
    },
    fr: {
      '%s cat': {
        one: '%d chat',
        other: '%d chats'
      }
    },
    ru: {
      '%s cat': {
        one: '%d кошка',
        few: '%d кошки',
        many: '%d кошек'
      }
    },
    ar: {
      '%s book': {
        zero: '‫٠ كتاب',
        one: 'كتاب',
        two: 'كتابان',
        few: '‫٣ كتب',
        many: '‫١١ كتابًا',
        other: '‫١٠٠ كتاب'
      }
    }
  }

  beforeEach(() => {
    TestScope = {}
    i18n.configure({
      locales: locales,
      register: TestScope,
      directory: directory,
      updateFiles: true,
      syncFiles: true,
      objectNotation: true
    })

    TestScope.setLocale('en')
    TestScope.__('Hello World') // <-- just inits
    for (let i = 0; i < locales.length; i++) {
      putJson(locales[i], fixture[locales[i]])
    }
  })

  it('A test phrase should have got written to all files', (done) => {
    should.deepEqual(getJson('en')['%s cat'], {
      one: '%d cat',
      other: '%d cats'
    })
    should.deepEqual(getJson('de')['%s cat'], {
      one: '%d Katze',
      other: '%d Katzen'
    })
    should.deepEqual(getJson('fr')['%s cat'], {
      one: '%d chat',
      other: '%d chats'
    })
    should.deepEqual(getJson('ru')['%s cat'], {
      one: '%d кошка',
      few: '%d кошки',
      many: '%d кошек'
    })
    done()
  })

  it('__n() should return correctly in russian', (done) => {
    TestScope.setLocale('ru')
    should.deepEqual(TestScope.__n('%s cat', 0), '0 кошек')
    should.deepEqual(TestScope.__n('%s cat', 1), '1 кошка')
    should.deepEqual(TestScope.__n('%s cat', 2), '2 кошки')
    should.deepEqual(TestScope.__n('%s cat', 5), '5 кошек')
    should.deepEqual(TestScope.__n('%s cat', 6), '6 кошек')
    should.deepEqual(TestScope.__n('%s cat', 21), '21 кошка')
    done()
  })

  it('__n() should return correctly in french', (done) => {
    TestScope.setLocale('fr')
    should.deepEqual(TestScope.__n('%s cat', 0), '0 chat')
    should.deepEqual(TestScope.__n('%s cat', 1), '1 chat')
    should.deepEqual(TestScope.__n('%s cat', 2), '2 chats')
    should.deepEqual(TestScope.__n('%s cat', 5), '5 chats')
    should.deepEqual(TestScope.__n('%s cat', 6), '6 chats')
    should.deepEqual(TestScope.__n('%s cat', 21), '21 chats')
    done()
  })

  it('__n() should return correctly in german', (done) => {
    TestScope.setLocale('de')
    should.deepEqual(TestScope.__n('%s cat', 0), '0 Katzen')
    should.deepEqual(TestScope.__n('%s cat', 1), '1 Katze')
    should.deepEqual(TestScope.__n('%s cat', 2), '2 Katzen')
    should.deepEqual(TestScope.__n('%s cat', 5), '5 Katzen')
    should.deepEqual(TestScope.__n('%s cat', 6), '6 Katzen')
    should.deepEqual(TestScope.__n('%s cat', 21), '21 Katzen')
    done()
  })

  it('__n() should return correctly in english', (done) => {
    TestScope.setLocale('en')
    should.deepEqual(TestScope.__n('%s cat', 0), '0 cats')
    should.deepEqual(TestScope.__n('%s cat', 1), '1 cat')
    should.deepEqual(TestScope.__n('%s cat', 2), '2 cats')
    should.deepEqual(TestScope.__n('%s cat', 5), '5 cats')
    should.deepEqual(TestScope.__n('%s cat', 6), '6 cats')
    should.deepEqual(TestScope.__n('%s cat', 21), '21 cats')
    done()
  })

  it('__n() should return correctly in arabic', (done) => {
    TestScope.setLocale('ar')
    should.deepEqual(TestScope.__n('%s book', 0), '‫٠ كتاب')
    should.deepEqual(TestScope.__n('%s book', 1), 'كتاب')
    should.deepEqual(TestScope.__n('%s book', 2), 'كتابان')
    should.deepEqual(TestScope.__n('%s book', 3), '‫٣ كتب')
    should.deepEqual(TestScope.__n('%s book', 11), '‫١١ كتابًا')
    should.deepEqual(TestScope.__n('%s book', 100), '‫١٠٠ كتاب')
    TestScope.__n('%s dog', 0)
    TestScope.__n('%s kitty', '%s kittens', 0)
    done()
  })

  it('__n() should return correctly in german for all regions', (done) => {
    const regions = ['de-DE', 'de-AT', 'de-CH']
    for (let i = 0; i < regions.length; i++) {
      TestScope.setLocale(regions[i])
      should.deepEqual(TestScope.__n('%s cat', 0), '0 Katzen')
      should.deepEqual(TestScope.__n('%s cat', 1), '1 Katze')
      should.deepEqual(TestScope.__n('%s cat', 2), '2 Katzen')
      should.deepEqual(TestScope.__n('%s cat', 5), '5 Katzen')
      should.deepEqual(TestScope.__n('%s cat', 6), '6 Katzen')
      should.deepEqual(TestScope.__n('%s cat', 21), '21 Katzen')
    }
    done()
  })
})

describe('i18n handles locales without a MakePlural rule', () => {
  let TestScope = {}
  let directory
  const warnings = []
  const locales = [
    'en',
    'de-DE',
    'dk',
    'gb',
    'xx-YY',
    'constructor-YY',
    'constructor',
    'toString',
    '__proto__'
  ]
  // "1" and "2" must never be picked: a rule resolved to an inherited
  // export like Object would turn the count into a numeric catalog key
  const fixture = {
    '%s cat': {
      1: 'numeric one',
      2: 'numeric two',
      one: '%s cat',
      other: '%s cats'
    }
  }

  beforeEach(() => {
    warnings.length = 0
    TestScope = {}
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-makeplural-'))
    for (let i = 0; i < locales.length; i++) {
      fs.writeFileSync(
        path.join(directory, locales[i] + '.json'),
        JSON.stringify(fixture)
      )
    }

    i18n.configure({
      locales: locales,
      register: TestScope,
      directory: directory,
      updateFiles: false,
      objectNotation: true,
      logWarnFn: (msg) => warnings.push(msg)
    })

    TestScope.setLocale('en')
  })

  afterEach(() => {
    for (let i = 0; i < locales.length; i++) {
      fs.unlinkSync(path.join(directory, locales[i] + '.json'))
    }
    fs.rmdirSync(directory)
  })

  it('__n() should fall back to "other" for unknown locale codes', (done) => {
    const unknown = ['dk', 'gb', 'xx-YY']
    for (let i = 0; i < unknown.length; i++) {
      TestScope.setLocale(unknown[i])
      should.deepEqual(TestScope.__n('%s cat', 1), '1 cats')
      should.deepEqual(TestScope.__n('%s cat', 3), '3 cats')
      should.deepEqual(
        TestScope.__n(
          { singular: '%s cat', plural: '%s cats', locale: unknown[i] },
          1
        ),
        '1 cats'
      )
    }
    done()
  })

  it('__n() should not use inherited exports as plural rule', (done) => {
    const inherited = ['constructor-YY', 'constructor', 'toString', '__proto__']
    for (let i = 0; i < inherited.length; i++) {
      TestScope.setLocale(inherited[i])
      should.deepEqual(TestScope.__n('%s cat', 1), '1 cats')
      should.deepEqual(TestScope.__n('%s cat', 2), '2 cats')
    }
    done()
  })

  it('__n() should warn about a missing plural rule on each call', (done) => {
    TestScope.setLocale('dk')
    TestScope.__n('%s cat', 1)
    TestScope.__n('%s cat', 3)
    should.deepEqual(warnings, [
      'WARN: No plural rule found for locale dk - using "other"',
      'WARN: No plural rule found for locale dk - using "other"'
    ])
    done()
  })

  it('__n() should still apply the rule of known locales', (done) => {
    const known = ['en', 'de-DE']
    for (let i = 0; i < known.length; i++) {
      TestScope.setLocale(known[i])
      should.deepEqual(TestScope.__n('%s cat', 1), '1 cat')
      should.deepEqual(TestScope.__n('%s cat', 2), '2 cats')
    }
    should.deepEqual(warnings, [])
    done()
  })
})
