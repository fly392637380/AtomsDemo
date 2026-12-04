FROM node:18.19.0
WORKDIR /DemoProject/
COPY package.json package.json
RUN npm -v
RUN npm i --registry=https://registry.npmmirror.com --legacy-peer-deps
COPY ./ ./
RUN npm run build

FROM nginx:stable-alpine
COPY --from=0 /DemoProject/dist /www/
COPY ./nginx.conf /etc/nginx/nginx.conf
