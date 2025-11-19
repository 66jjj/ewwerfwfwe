// 自动售货系统 - 主程序文件

// 商品类 (Product)
// 用于表示售货机中的单个商品
class Product {
    // 构造函数：初始化商品的基本信息
    constructor(name, price, stock) {
        this.name = name;      // 商品名称
        this.price = price;    // 商品价格
        this.stock = stock;    // 商品库存
    }

    // 获取商品信息的方法
    getInfo() {
        return {
            name: this.name,
            price: this.price,
            stock: this.stock
        };
    }

    // 添加库存的方法
    addStock(amount) {
        if (amount > 0) {
            this.stock += amount;
            return true;
        }
        return false;
    }

    // 减少库存的方法
    reduceStock(amount) {
        if (amount > 0 && this.stock >= amount) {
            this.stock -= amount;
            return true;
        }
        return false;
    }
}

// 售货机类 (SellingMachine)
// 用于管理整个自动售货系统
class SellingMachine {
    // 构造函数：初始化售货机
    constructor() {
        this.products = new Map(); // 使用Map存储商品，键为商品名称
        this.initializeProducts();  // 初始化一些默认商品
    }

    // 初始化默认商品
    initializeProducts() {
        // 添加一些常见的商品到售货机
        this.addProduct('可乐', 3.5, 10);
        this.addProduct('雪碧', 3.5, 8);
        this.addProduct('矿泉水', 2.0, 15);
        this.addProduct('薯片', 5.0, 6);
        this.addProduct('巧克力', 4.5, 7);
        this.addProduct('饼干', 3.0, 9);
    }

    // 添加新商品或更新现有商品
    addProduct(name, price, stock) {
        if (this.products.has(name)) {
            // 如果商品已存在，更新价格和库存
            const product = this.products.get(name);
            product.price = price;
            product.addStock(stock);
        } else {
            // 如果商品不存在，创建新商品
            const product = new Product(name, price, stock);
            this.products.set(name, product);
        }
    }

    // 列出所有商品信息
    listProducts() {
        console.log('========== 商品列表 ==========');
        if (this.products.size === 0) {
            console.log('售货机暂无商品');
            return;
        }

        let index = 1;
        this.products.forEach((product, name) => {
            const info = product.getInfo();
            console.log(`${index}. ${info.name} - 价格: ¥${info.price.toFixed(2)} - 库存: ${info.stock}件`);
            index++;
        });
        console.log('==============================');
    }

    // 给指定商品补货
    restock(productName, amount) {
        if (!this.products.has(productName)) {
            console.log(`错误：商品 "${productName}" 不存在`);
            return false;
        }

        if (amount <= 0) {
            console.log('错误：补货数量必须大于0');
            return false;
        }

        const product = this.products.get(productName);
        product.addStock(amount);
        console.log(`成功给 "${productName}" 补货 ${amount} 件，当前库存: ${product.stock} 件`);
        return true;
    }

    // 销售商品
    sellProduct(productName, quantity, money) {
        // 检查商品是否存在
        if (!this.products.has(productName)) {
            console.log(`错误：商品 "${productName}" 不存在`);
            return { success: false, message: '商品不存在' };
        }

        // 检查数量是否有效
        if (quantity <= 0) {
            console.log('错误：购买数量必须大于0');
            return { success: false, message: '购买数量必须大于0' };
        }

        const product = this.products.get(productName);
        
        // 检查库存是否充足
        if (product.stock < quantity) {
            console.log(`错误：库存不足，当前库存: ${product.stock} 件，需要: ${quantity} 件`);
            return { success: false, message: '库存不足' };
        }

        // 计算总价
        const totalPrice = product.price * quantity;
        
        // 检查金额是否充足
        if (money < totalPrice) {
            const shortage = totalPrice - money;
            console.log(`错误：金额不足，需要: ¥${totalPrice.toFixed(2)}，支付: ¥${money.toFixed(2)}，还差: ¥${shortage.toFixed(2)}`);
            return { success: false, message: '金额不足', needed: totalPrice, paid: money, shortage: shortage };
        }

        // 执行销售
        product.reduceStock(quantity);
        const change = money - totalPrice;
        
        console.log(`购买成功！商品: ${productName}，数量: ${quantity}，总价: ¥${totalPrice.toFixed(2)}，支付: ¥${money.toFixed(2)}，找零: ¥${change.toFixed(2)}`);
        console.log(`"${productName}" 剩余库存: ${product.stock} 件`);
        
        return { 
            success: true, 
            message: '购买成功', 
            product: productName, 
            quantity: quantity, 
            totalPrice: totalPrice, 
            paid: money, 
            change: change,
            remainingStock: product.stock 
        };
    }

    // 获取商品详细信息
    getProductInfo(productName) {
        if (!this.products.has(productName)) {
            return null;
        }
        return this.products.get(productName).getInfo();
    }
}

// 可视化操作界面类
class VendingMachineUI {
    constructor() {
        this.machine = new SellingMachine();
        this.setupUI();
    }

    // 设置用户界面
    setupUI() {
        console.log('🏪 自动售货系统启动成功！');
        console.log('=====================================');
        
        // 显示初始商品列表
        this.machine.listProducts();
        
        // 显示操作菜单
        this.showMenu();
    }

    // 显示操作菜单
    showMenu() {
        console.log('\n📋 请选择操作：');
        console.log('1. 查看所有商品');
        console.log('2. 商品补货');
        console.log('3. 购买商品');
        console.log('4. 查看商品详情');
        console.log('5. 退出系统');
        console.log('=====================================');
    }

    // 处理用户选择
    handleChoice(choice) {
        switch(choice) {
            case '1':
                this.machine.listProducts();
                break;
            case '2':
                this.handleRestock();
                break;
            case '3':
                this.handlePurchase();
                break;
            case '4':
                this.handleProductInfo();
                break;
            case '5':
                console.log('感谢使用自动售货系统，再见！');
                return false;
            default:
                console.log('无效选择，请重新输入');
        }
        this.showMenu();
        return true;
    }

    // 处理补货操作
    handleRestock() {
        console.log('\n📦 商品补货操作');
        const productName = prompt('请输入商品名称：');
        const amount = parseInt(prompt('请输入补货数量：'));
        
        if (productName && !isNaN(amount) && amount > 0) {
            this.machine.restock(productName, amount);
        } else {
            console.log('输入无效，补货失败');
        }
    }

    // 处理购买操作
    handlePurchase() {
        console.log('\n💰 购买商品操作');
        const productName = prompt('请输入商品名称：');
        const quantity = parseInt(prompt('请输入购买数量：'));
        const money = parseFloat(prompt('请输入支付金额：'));
        
        if (productName && !isNaN(quantity) && quantity > 0 && !isNaN(money) && money > 0) {
            this.machine.sellProduct(productName, quantity, money);
        } else {
            console.log('输入无效，购买失败');
        }
    }

    // 处理查看商品详情操作
    handleProductInfo() {
        console.log('\n🔍 查看商品详情');
        const productName = prompt('请输入商品名称：');
        
        if (productName) {
            const info = this.machine.getProductInfo(productName);
            if (info) {
                console.log(`商品详情：${info.name} - 价格: ¥${info.price.toFixed(2)} - 库存: ${info.stock}件`);
            } else {
                console.log(`商品 "${productName}" 不存在`);
            }
        }
    }
}

// 演示函数：展示系统功能
function demonstrateSystem() {
    console.log('🎯 自动售货系统演示开始\n');
    
    // 创建售货机实例
    const machine = new SellingMachine();
    
    // 1. 显示初始商品列表
    console.log('1️⃣ 显示初始商品列表：');
    machine.listProducts();
    
    // 2. 演示补货功能
    console.log('\n2️⃣ 演示补货功能：');
    machine.restock('可乐', 5);
    machine.restock('薯片', 3);
    
    // 3. 演示成功购买
    console.log('\n3️⃣ 演示成功购买：');
    machine.sellProduct('可乐', 2, 10.0);
    
    // 4. 演示库存不足
    console.log('\n4️⃣ 演示库存不足：');
    machine.sellProduct('巧克力', 10, 50.0);
    
    // 5. 演示金额不足
    console.log('\n5️⃣ 演示金额不足：');
    machine.sellProduct('矿泉水', 3, 5.0);
    
    // 6. 显示最终商品列表
    console.log('\n6️⃣ 最终商品列表：');
    machine.listProducts();
    
    console.log('\n🎉 演示结束！');
}

// 简单的交互式界面（使用Node.js的readline模块）
function startInteractiveMode() {
    const readline = require('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const ui = new VendingMachineUI();
    
    function askQuestion() {
        rl.question('\n请输入您的选择 (1-5): ', (choice) => {
            const shouldContinue = ui.handleChoice(choice);
            if (shouldContinue) {
                askQuestion();
            } else {
                rl.close();
            }
        });
    }
    
    askQuestion();
}

// 导出类供其他模块使用
module.exports = {
    Product,
    SellingMachine,
    VendingMachineUI
};

// 如果直接运行此文件，执行演示
if (require.main === module) {
    // 运行演示
    demonstrateSystem();
    
    // 如果需要交互式界面，取消下面的注释
    // startInteractiveMode();
}