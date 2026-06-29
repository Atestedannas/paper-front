<template>
  <div class="map-background" aria-hidden="true">
    <div class="grid-layer"></div>
  </div>
</template>

<script setup>
// 靛蓝学术风背景：极淡静态网格 + 顶部靛蓝光晕，干净不喧宾夺主
</script>

<style scoped>
.map-background {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  /* slate-50 底 + 顶部极淡靛蓝光晕，营造层次但不抢戏 */
  background:
    radial-gradient(1200px 600px at 50% -10%, rgba(79, 70, 229, 0.06), transparent 70%),
    radial-gradient(900px 500px at 90% 10%, rgba(14, 165, 233, 0.04), transparent 70%),
    #f8fafc;
}

/* 极淡静态网格：slate-200 细线，极低透明度 */
.grid-layer {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.12) 1px, transparent 1px);
  background-size: 44px 44px;
  /* 网格向边缘渐隐，避免整屏满铺的廉价感 */
  -webkit-mask-image: radial-gradient(circle at 50% 30%, #000 0%, transparent 75%);
  mask-image: radial-gradient(circle at 50% 30%, #000 0%, transparent 75%);
}
</style>
