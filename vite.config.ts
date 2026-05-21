import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

/**
 * playground 는 세 sibling 라이브러리의 *소스* 를 직접 import 합니다.
 * 빌드 단계 없이 통합 데모를 돌릴 수 있도록 alias 로 가리킵니다.
 *
 * 실제 npm 게시본을 쓰려면 alias 를 제거하고 package.json 의 file: 의존만 두세요.
 */
export default defineConfig({
  plugins: [vue()],
  server: { port: 5183, open: true },
  resolve: {
    alias: {
      'vue-force-network-map': fileURLToPath(
        new URL('../vue-force-network-map/src/lib/index.ts', import.meta.url),
      ),
      'vue-bullseye-chart': fileURLToPath(
        new URL('../vue-bullseye-chart/src/lib/index.ts', import.meta.url),
      ),
      'vue-safe-iframe': fileURLToPath(
        new URL('../vue-safe-iframe/src/lib/index.ts', import.meta.url),
      ),
    },
  },
});
