import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Packager } from 'electron-builder'
import { describe, expect, it } from 'vitest'

describe('macOS 打包配置', () => {
  it.each([
    {
      config: 'electron-builder.yml',
      appId: 'com.ls63cc.fucha',
      name: '浮槎',
      resources: 'build/lproj',
    },
    {
      config: 'electron-builder.dev.yml',
      appId: 'com.ls63cc.fucha.dev',
      name: '浮槎 Dev',
      resources: 'build/lproj-dev',
    },
  ])('$config 所有语言均使用对应版本的中文应用名', async ({ config, appId, name, resources }) => {
    const packager = new Packager(config === 'electron-builder.yml' ? {} : { config })
    await packager.validateConfig()

    expect(packager.config.appId).toBe(appId)
    expect(packager.config.productName).toBe(name)
    expect(packager.config.executableName).toBe('fucha')
    expect(packager.config.electronLanguages).toEqual(['zh-CN', 'en'])
    expect(packager.config.mac?.artifactName).toBe('${name}-${version}-macos-${arch}.${ext}')
    expect(packager.config.mac?.extendInfo).toMatchObject({
      CFBundleDevelopmentRegion: 'zh-Hans',
      CFBundleDisplayName: 'fucha',
      LSHasLocalizedDisplayName: true,
    })
    const localeSources = {
      'zh-Hans': 'zh-Hans',
      zh_CN: 'zh_CN',
      zh_TW: 'zh_CN',
      en: 'en',
      en_GB: 'en',
    }
    expect(packager.config.mac?.extraResources).toEqual(
      Object.entries(localeSources).map(([locale, source]) => ({
        from: `${resources}/${source}.lproj`,
        to: `${locale}.lproj`,
      }))
    )
    for (const locale of new Set(Object.values(localeSources))) {
      const strings = await readFile(
        join(resources, `${locale}.lproj`, 'InfoPlist.strings'),
        'utf8'
      )
      expect(strings).toContain(`"CFBundleDisplayName" = "${name}";`)
      expect(strings).toContain(`"CFBundleName" = "${name}";`)
    }
  })
})
