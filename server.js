// BigInteger implementation for JavaScript
class BigInt {
    constructor(value) {
        if (typeof value === 'string') {
            // Handle negative numbers
            if (value.startsWith('-')) {
                this.isNegative = true;
                value = value.substring(1);
            } else {
                this.isNegative = false;
            }
            this.value = BigInt.parseString(value);
        } else if (typeof value === 'number') {
            this.isNegative = value < 0;
            this.value = BigInt.parseString(Math.abs(value).toString());
        } else if (value instanceof BigInt) {
            this.value = [...value.value];
            this.isNegative = value.isNegative;
        } else {
            this.value = [0];
            this.isNegative = false;
        }
    }
  
    static parseString(str) {
        if (str === '0') return [0];
        return str.split('').map(char => {
            const num = parseInt(char, 10);
            if (isNaN(num)) throw new Error(`Invalid digit: ${char}`);
            return num;
        }).reverse();
    }
  
    toString() {
        const numStr = this.value.slice().reverse().join('');
        return this.isNegative ? '-' + numStr : numStr;
    }
  
    add(other) {
        if (this.isNegative && !other.isNegative) {
            return other.subtract(this.negate());
        }
        if (!this.isNegative && other.isNegative) {
            return this.subtract(other.negate());
        }
        if (this.isNegative && other.isNegative) {
            return this.negate().add(other.negate()).negate();
        }
  
        const result = [];
        let carry = 0;
        const maxLength = Math.max(this.value.length, other.value.length);
  
        for (let i = 0; i < maxLength; i++) {
            const a = i < this.value.length ? this.value[i] : 0;
            const b = i < other.value.length ? other.value[i] : 0;
            const sum = a + b + carry;
            result.push(sum % 10);
            carry = Math.floor(sum / 10);
        }
  
        if (carry > 0) {
            result.push(carry);
        }
  
        const bigInt = new BigInt('0');
        bigInt.value = result;
        return bigInt;
    }
  
    subtract(other) {
        if (this.isNegative && !other.isNegative) {
            return this.negate().add(other).negate();
        }
        if (!this.isNegative && other.isNegative) {
            return this.add(other.negate());
        }
        if (this.isNegative && other.isNegative) {
            return other.negate().subtract(this.negate());
        }
  
        // this and other are both positive
        if (this.compare(other) < 0) {
            return other.subtract(this).negate();
        }
  
        const result = [];
        let borrow = 0;
  
        for (let i = 0; i < this.value.length; i++) {
            let a = this.value[i] - borrow;
            const b = i < other.value.length ? other.value[i] : 0;
            
            if (a < b) {
                a += 10;
                borrow = 1;
            } else {
                borrow = 0;
            }
            
            result.push(a - b);
        }
  
        // Remove leading zeros
        while (result.length > 1 && result[result.length - 1] === 0) {
            result.pop();
        }
  
        const bigInt = new BigInt('0');
        bigInt.value = result;
        return bigInt;
    }
  
    multiply(other) {
        const result = new BigInt('0');
        
        for (let i = 0; i < this.value.length; i++) {
            let temp = new Array(i).fill(0);
            let carry = 0;
            
            for (let j = 0; j < other.value.length; j++) {
                const product = this.value[i] * other.value[j] + carry;
                temp.push(product % 10);
                carry = Math.floor(product / 10);
            }
            
            if (carry > 0) {
                temp.push(carry);
            }
            
            const tempBigInt = new BigInt('0');
            tempBigInt.value = temp;
            result.value = result.add(tempBigInt).value;
        }
        
        result.isNegative = this.isNegative !== other.isNegative;
        return result;
    }
  
    compare(other) {
        if (this.value.length !== other.value.length) {
            return this.value.length - other.value.length;
        }
        for (let i = this.value.length - 1; i >= 0; i--) {
            if (this.value[i] !== other.value[i]) {
                return this.value[i] - other.value[i];
            }
        }
        return 0;
    }
  
    equals(other) {
        return this.compare(other) === 0 && this.isNegative === other.isNegative;
    }
  
    negate() {
        const result = new BigInt(this);
        result.isNegative = !this.isNegative;
        return result;
    }
  
    static ZERO = new BigInt('0');
    static ONE = new BigInt('1');
    static MINUS_ONE = new BigInt('-1');
  }
  
  function hashiraPlacements(jsonInput) {
    const json = typeof jsonInput === 'string' ? JSON.parse(jsonInput) : jsonInput;
    const keys = json.keys;
    const n = keys.n;
    const k = keys.k;
    
    const roots = [];
    
    // Extract all roots
    for (let i = 1; i <= n; i++) {
        if (json[i.toString()]) {
            const rootObj = json[i.toString()];
            const base = parseInt(rootObj.base);
            const value = rootObj.value;
            
            const rootValue = convertToBase10(value, base);
            roots.push(rootValue);
        }
    }
    
    // Use first k roots for interpolation
    const selectedRoots = roots.slice(0, k);
    
    // Find polynomial coefficients using Lagrange interpolation
    return lagrangeInterpolation(selectedRoots);
  }
  
  function convertToBase10(number, base) {
    if (base === 10) {
        return new BigInt(number);
    }
    
    let result = new BigInt('0');
    const baseBig = new BigInt(base.toString());
    
    for (let i = 0; i < number.length; i++) {
        const c = number.charAt(i);
        let digitValue;
        
        if (c >= '0' && c <= '9') {
            digitValue = parseInt(c, 10);
        } else if (c >= 'a' && c <= 'z') {
            digitValue = 10 + (c.charCodeAt(0) - 'a'.charCodeAt(0));
        } else if (c >= 'A' && c <= 'Z') {
            digitValue = 10 + (c.charCodeAt(0) - 'A'.charCodeAt(0));
        } else {
            throw new Error(`Invalid character in number: ${c}`);
        }
        
        if (digitValue >= base) {
            throw new Error(`Digit ${c} is invalid for base ${base}`);
        }
        
        const power = baseBigPow(baseBig, number.length - i - 1);
        const digitBig = new BigInt(digitValue.toString());
        result = result.add(digitBig.multiply(power));
    }
    
    return result;
  }
  
  function baseBigPow(base, exponent) {
    if (exponent === 0) return new BigInt('1');
    let result = new BigInt('1');
    for (let i = 0; i < exponent; i++) {
        result = result.multiply(base);
    }
    return result;
  }
  
  function lagrangeInterpolation(roots) {
    const degree = roots.length - 1;
    const coefficients = new Array(degree + 1).fill(new BigInt('0'));
    
    for (let i = 0; i < roots.length; i++) {
        const xi = roots[i];
        let term = [new BigInt('1')];
        let denominator = new BigInt('1');
        
        for (let j = 0; j < roots.length; j++) {
            if (i !== j) {
                const xj = roots[j];
                // (x - xj)
                const polyTerm = [xj.negate(), new BigInt('1')];
                term = multiplyPolynomial(term, polyTerm);
                denominator = denominator.multiply(xi.subtract(xj));
            }
        }
        
        // Scale term by 1/denominator and add to coefficients
        for (let j = 0; j < term.length; j++) {
            if (j < coefficients.length) {
                coefficients[j] = coefficients[j].add(term[j]);
            }
        }
    }
    
    return coefficients;
  }
  
  function multiplyPolynomial(poly1, poly2) {
    const result = new Array(poly1.length + poly2.length - 1).fill(new BigInt('0'));
    
    for (let i = 0; i < poly1.length; i++) {
        for (let j = 0; j < poly2.length; j++) {
            const product = poly1[i].multiply(poly2[j]);
            const current = result[i + j];
            result[i + j] = current.add(product);
        }
    }
    
    return result;
  }
  
  // Test function
  function testHashiraPlacements() {
    const sampleInput = {
        "keys": {
            "n": 4,
            "k": 3
        },
        "1": {
            "base": "10",
            "value": "4"
        },
        "2": {
            "base": "2",
            "value": "111"
        },
        "3": {
            "base": "10",
            "value": "12"
        },
        "6": {
            "base": "4",
            "value": "213"
        }
    };
  
    console.log("Testing with sample input...");
    const coefficients = hashiraPlacements(sampleInput);
    
    console.log("Polynomial Coefficients (from highest to lowest degree):");
    for (let i = coefficients.length - 1; i >= 0; i--) {
        console.log(`a_${i} = ${coefficients[i].toString()}`);
    }
    
    return coefficients;
  }
  
  // Run the test
  testHashiraPlacements();