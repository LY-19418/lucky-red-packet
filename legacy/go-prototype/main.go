package main

import (
	"crypto/rand"
	"fmt"
	"math/big"
)

// randomInt 生成 [min, max] 范围的安全随机整数
func randomInt(min, max int64) (int64, error) {
	if min > max {
		return 0, fmt.Errorf("invalid random range")
	}

	n := new(big.Int).Sub(
		big.NewInt(max),
		big.NewInt(min),
	)
	n.Add(n, big.NewInt(1))

	result, err := rand.Int(rand.Reader, n)
	if err != nil {
		return 0, err
	}

	return result.Int64() + min, nil
}

// DoubleAverage 二倍均值算法
// total: 总金额，单位分
// count: 红包数量
func DoubleAverage(total int64, count int) ([]int64, error) {
	if count <= 0 || total < int64(count) {
		return nil, fmt.Errorf("invalid arguments")
	}

	result := make([]int64, 0, count)
	remaining := total

	for people := count; people > 0; people-- {
		if people == 1 {
			result = append(result, remaining)
			break
		}

		max := 2 * remaining / int64(people)
		// 为后面每人预留 1 分保底，避免剩余不足导致有人拿到 0 分
		if limit := remaining - int64(people-1); max > limit {
			max = limit
		}

		amount, err := randomInt(1, max)
		if err != nil {
			return nil, err
		}

		result = append(result, amount)
		remaining -= amount
	}

	// 洗牌：金额与抢的顺序无关，避免手气最佳位置偏后
	// 只在生成（发包前）执行一次并把顺序固定下来；领取时直接按下标取已定金额，
	// 不能每次领取都重新洗牌，否则同一份红包可能被重复分配
	if err := shuffle(result); err != nil {
		return nil, err
	}

	return result, nil
}

// shuffle Fisher-Yates 均匀洗牌
func shuffle(amounts []int64) error {
	for i := len(amounts) - 1; i > 0; i-- {
		j, err := randomInt(0, int64(i))
		if err != nil {
			return err
		}

		amounts[i], amounts[j] = amounts[j], amounts[i]
	}

	return nil
}

func main() {
	amounts, err := DoubleAverage(10000, 10)
	if err != nil {
		panic(err)
	}

	var sum int64

	for i, amount := range amounts {
		fmt.Printf("第%d人获得：%.2f元\n", i+1, float64(amount)/100)
		sum += amount
	}

	fmt.Printf("红包总金额：%.2f元\n", float64(sum)/100)
}
