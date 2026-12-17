const { I18n } = require('..')
const should = require('should')
const fs = require('fs')
const os = require('os')
const path = require('path')

describe('empty locale file', () => {
  let directory
  let file

  before(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-empty-'))
    file = path.join(directory, 'en.json')
    fs.writeFileSync(file, '')
  })

  after(() => {
    fs.unlinkSync(file)
    fs.rmdirSync(directory)
  })

  it('should return the phrase and leave the file untouched', () => {
    const i18n = new I18n({
      locales: ['en'],
      defaultLocale: 'en',
      directory,
      updateFiles: false
    })

    should.equal(i18n.__('Hello'), 'Hello')
    should.deepEqual(i18n.getCatalog('en'), { Hello: 'Hello' })

    should.equal(fs.readFileSync(file, 'utf-8'), '')
    should.deepEqual(fs.readdirSync(directory), ['en.json'])
  })
})
