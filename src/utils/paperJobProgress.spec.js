import { describe, expect, it } from 'vitest'
import { getPaperJobProgress } from './paperJobProgress'

describe('paper job progress presentation', () => {
  it('uses backend progress when it is available', () => {
    expect(getPaperJobProgress({ status: 'running', stage: 'transplant', progress: 47 })).toMatchObject({
      percentage: 47,
      title: '正在处理论文',
      stageText: '正在按模板修正格式'
    })
  })

  it('shows manual review as a stopped review state instead of pending', () => {
    expect(getPaperJobProgress({ status: 'manual_review', stage: 'manual_review' })).toMatchObject({
      percentage: 92,
      title: '需要复核',
      statusText: '需要复核',
      stageText: '等待人工复核',
      isTerminal: true,
      canAutoDownload: false
    })
  })

  it('allows downloading a draft when manual review has an output path', () => {
    expect(getPaperJobProgress({ status: 'manual_review', stage: 'manual_review', download_path: 'final.docx' })).toMatchObject({
      percentage: 92,
      title: '需要复核',
      subtitle: '系统已生成修正草稿，但复检仍有问题，可先下载草稿继续人工调整。',
      statusText: '需要复核',
      progressStatus: '',
      isTerminal: true,
      canAutoDownload: true
    })
  })

  it('marks verified jobs as downloadable and complete', () => {
    expect(getPaperJobProgress({ status: 'verified_pass', stage: 'done' })).toMatchObject({
      percentage: 100,
      title: '复检完成',
      statusText: '已完成',
      isTerminal: true,
      canAutoDownload: true
    })
  })
})
