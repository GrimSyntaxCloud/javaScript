require('dotenv').config({quiet:true});
const path=require('node:path');
const webpack=require('webpack');
module.exports={
 entry:{"home": "./src/js/home.js"},
 output:{path:path.resolve(__dirname,'dist'),filename:'[name].js',publicPath:'/dist/',clean:true},
 devServer:{host:'127.0.0.1',port:8080,static:{directory:__dirname},devMiddleware:{publicPath:'/dist/'},hot:true},
 module:{rules:[
 {test:/\.css$/,use:['style-loader','css-loader']},
 {test:/\.less$/,use:['style-loader','css-loader','less-loader']},
 {test:/\.(svg|eot|ttf|woff2?|png|jpe?g|gif)$/i,type:'asset/resource'}
 ]},
 plugins:[new webpack.DefinePlugin({NODE_ENV:JSON.stringify(process.env.NODE_ENV||'development'),SERVER_URL:JSON.stringify(process.env.SERVER_URL||'http://127.0.0.1:3000')})]
};
