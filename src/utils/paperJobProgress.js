const STATUS_TEXT = {
  uploaded: '已上传',
  patched: '已修正',
  verified_pass: '已完成',
  manual_review: '需要复核',
  running: '处理中',
  processing: '处理中',
  failed: '处理失败',
  error: '处理失败'
}

const STAGE_INFO = {
  queued: { text: '等待进入处理队列', percentage: 8 },
  parsing: { text: '正在解析 DOCX 结构', percentage: 22 },
  profile: { text: '正在读取模板画像', percentage: 34 },
  transplant: { text: '正在按模板修正格式', percentage: 58 },
  patch_attempted: { text: '正在修复可自动处理的问题', percentage: 76 },
  verifying: { text: '正在复检修正结果', percentage: 86 },
  verified: { text: '复检已通过', percentage: 100 },
  manual_review: { text: '等待人工复核', percentage: 92 }
}

const clampPercentage = (value) => {
  const number = Number(value)
  if (!Number.isFinite(number)) return null
  return Math.max(0, Math.min(100, Math.round(number)))
}

export const getPaperJobProgress = (job, options = {}) => {
  const status = job?.status || 'uploaded'
  const stage = job?.stage || 'queued'
  const backendProgress = clampPercentage(job?.progress ?? job?.percentage ?? job?.progress_percent)
  const fallbackProgress = clampPercentage(options.fallbackPercentage)
  const stageInfo = STAGE_INFO[stage] || { text: stage || '等待处理', percentage: 12 }
  const hasDownload = Boolean(job?.download_path || job?.download_url)
  const isVerified = status === 'verified_pass'
  const isManualReview = status === 'manual_review'
  const isFailed = status === 'failed' || status === 'error'
  const isRunningStatus = status === 'running' || status === 'processing'
  const isTerminal = isVerified || isManualReview || isFailed
  const canAutoDownload = isVerified || hasDownload

  let percentage = backendProgress ?? stageInfo.percentage
  if ((options.running || isRunningStatus) && !isTerminal) {
    percentage = Math.max(percentage, fallbackProgress ?? 15)
  }
  if (isVerified) {
    percentage = 100
  } else if (isManualReview) {
    percentage = Math.max(percentage, 92)
  } else if (isFailed) {
    percentage = Math.max(percentage, 100)
  }

  let title = '等待处理'
  let subtitle = '系统正在执行 DOCX 闭环处理，请保持页面打开。'
  if ((options.running || isRunningStatus) && !isTerminal) {
    title = '正在处理论文'
    subtitle = '系统正在修正并复检 DOCX，完成后会自动下载可交付文件。'
  }
  if (isVerified) {
    title = '复检完成'
    subtitle = '论文已完成格式检查与修正，正在准备下载。'
  } else if (isManualReview) {
    title = '需要复核'
    subtitle = hasDownload
      ? '系统已生成修正草稿，但复检仍有问题，可先下载草稿继续人工调整。'
      : '系统已完成自动处理，但复检仍有问题，当前不会自动下载，请查看历史或联系人工处理。'
  } else if (isFailed) {
    title = '任务处理失败'
    subtitle = job?.error || job?.message || '任务执行失败，请重新运行或联系人工处理。'
  }

  return {
    percentage,
    title,
    subtitle,
    statusText: STATUS_TEXT[status] || status,
    stageText: stageInfo.text,
    progressStatus: isFailed ? 'exception' : isVerified ? 'success' : '',
    isTerminal,
    canAutoDownload
  }
}
