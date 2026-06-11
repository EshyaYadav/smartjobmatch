interface Props {
  score: number
  size?: 'sm' | 'md' | 'lg'
}

export default function ScoreBadge({ score, size = 'md' }: Props) {
  const tier = score >= 70 ? 'high' : score >= 40 ? 'mid' : 'low'
  const classes = {
    high: 'score-high',
    mid: 'score-mid',
    low: 'score-low',
  }[tier]

  const sizeClasses = {
    sm: 'text-2xs px-1.5 py-0.5',
    md: 'text-xs px-2 py-0.5',
    lg: 'text-sm px-2.5 py-1 font-semibold',
  }[size]

  return (
    <span className={`font-mono border rounded inline-block tabular-nums ${classes} ${sizeClasses}`}>
      {score}
    </span>
  )
}
