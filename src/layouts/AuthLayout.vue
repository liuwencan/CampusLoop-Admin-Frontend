<script setup lang="ts">
import { AuditOutlined, SafetyCertificateOutlined, TeamOutlined } from '@ant-design/icons-vue'
import BrandLogo from '@/shared/components/base/BrandLogo.vue'

const features = [
  {
    icon: SafetyCertificateOutlined,
    title: '校园身份，双重守护',
    description: '校园与实名认证审核，守护每一位同学的信任。',
  },
  {
    icon: TeamOutlined,
    title: '连接同学，让好物流转',
    description: '维护友好的交易秩序，让校内面交更安心。',
  },
  {
    icon: AuditOutlined,
    title: '每一次管理，都有迹可循',
    description: '商品审核与交易监管，让平台运营清晰有序。',
  },
]
</script>

<template>
  <main class="auth-layout">
    <section class="story" aria-label="循物平台介绍">
      <header class="story__header"><BrandLogo /><span class="edition">管理中心</span></header>
      <div class="story__body">
        <div class="story__eyebrow"><span></span> 让校园好物，继续下一段旅程</div>
        <h1>
          让闲置好物在校园里<br class="story__break" />安心循环<span class="story__period">。</span>
        </h1>
        <p class="story__description">
          一个有温度的校园二手市集。<br />从专业教材、数码外设到宿舍生活好物，让每一份闲置都物尽其用。
        </p>
        <ul class="features">
          <li v-for="feature in features" :key="feature.title" class="feature">
            <div class="feature__icon"><component :is="feature.icon" /></div>
            <div>
              <h2>{{ feature.title }}</h2>
              <p>{{ feature.description }}</p>
            </div>
          </li>
        </ul>
      </div>
      <footer class="story__footer">
        <span>连接校园，让价值循环。</span><span>CAMPUSLOOP</span>
      </footer>
      <svg class="story__decoration" viewBox="0 0 480 480" fill="none" aria-hidden="true">
        <circle cx="240" cy="240" r="200" />
        <circle cx="240" cy="240" r="150" />
        <circle cx="240" cy="240" r="100" />
      </svg>
    </section>
    <section class="login-panel" aria-label="管理员登录">
      <div class="login-panel__mobile-brand"><BrandLogo /></div>
      <div class="login-panel__content"><slot /></div>
      <footer class="login-panel__footer">
        CampusLoop 循物 <span>·</span> 校园里的好物，值得再次相遇
      </footer>
    </section>
  </main>
</template>

<style scoped>
.auth-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 100svh;
}
.story {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  overflow: hidden;
  padding: 46px 7%;
  background: var(--color-panel);
  border-right: 1px solid var(--color-line);
}
.story__header,
.story__footer {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.edition {
  padding: 5px 10px;
  border: 1px solid var(--color-line);
  border-radius: 5px;
  color: var(--color-muted);
  font-size: 11px;
  white-space: nowrap;
}
.story__body {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 570px;
  margin: auto 0;
  padding: 90px 0 100px;
}
.story__eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 24px;
  color: var(--color-muted);
  font-size: 12px;
  letter-spacing: 1px;
}
.story__eyebrow span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-primary);
  box-shadow: 0 0 0 4px var(--color-primary-soft);
}
h1 {
  margin: 0 0 20px;
  font-size: clamp(29px, 2.55vw, 43px);
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: -1.6px;
}
.story__period {
  color: var(--color-primary);
}
.story__description {
  max-width: 460px;
  margin: 0;
  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.95;
}
.features {
  display: grid;
  gap: 26px;
  margin: 42px 0 0;
  padding: 0;
  list-style: none;
}
.feature {
  display: flex;
  align-items: center;
  gap: 15px;
}
.feature__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border: 1px solid var(--color-line);
  border-radius: 12px;
  background: var(--color-white);
  color: var(--color-primary);
  font-size: 21px;
}
.feature h2 {
  margin: 0 0 5px;
  font-size: 14px;
  font-weight: 600;
}
.feature p {
  margin: 0;
  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.7;
}
.story__footer {
  color: var(--color-muted);
  font-size: 11px;
}
.story__footer > :last-child {
  font-size: 9px;
  letter-spacing: 2px;
  opacity: 0.7;
}
.story__decoration {
  position: absolute;
  right: -255px;
  bottom: -260px;
  width: 600px;
  height: 600px;
  stroke: var(--color-line);
  stroke-width: 1;
  pointer-events: none;
}
.login-panel {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 92px 48px 110px;
  background: var(--color-white);
}
.login-panel__content {
  width: 100%;
  max-width: 400px;
}
.login-panel__mobile-brand {
  display: none;
}
.login-panel__footer {
  position: absolute;
  right: 20px;
  bottom: 34px;
  left: 20px;
  color: var(--color-muted);
  font-size: 11px;
  text-align: center;
}
.login-panel__footer span {
  padding: 0 7px;
}
@media (min-width: 1600px) {
  .story {
    padding: 48px 64px;
  }
  .story__body {
    max-width: 650px;
  }
  .story__break {
    display: none;
  }
  h1 {
    font-size: 35px;
    letter-spacing: -1px;
  }
}
@media (max-width: 1100px) {
  .story {
    padding: 36px 32px;
  }
  .edition {
    display: none;
  }
  .login-panel {
    padding-right: 36px;
    padding-left: 36px;
  }
  h1 {
    font-size: 31px;
  }
}
@media (max-width: 760px) {
  .auth-layout {
    display: block;
  }
  .story {
    display: none;
  }
  .login-panel {
    min-height: 100svh;
    padding: 145px 28px 100px;
  }
  .login-panel__mobile-brand {
    position: absolute;
    top: 30px;
    left: 28px;
    display: block;
  }
  .login-panel__footer {
    bottom: 26px;
    font-size: 10px;
  }
}
@media (max-height: 720px) and (min-width: 761px) {
  .story {
    padding-top: 28px;
    padding-bottom: 28px;
  }
  .story__body {
    padding: 55px 0;
  }
  .story__eyebrow {
    margin-bottom: 16px;
  }
  .features {
    gap: 20px;
    margin-top: 30px;
  }
  .login-panel {
    padding-top: 50px;
    padding-bottom: 85px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .story__body,
  .login-panel__content {
    animation: appear 0.45s ease-out both;
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
</style>
